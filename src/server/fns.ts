import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseStatus } from '@tanstack/react-start/server'

import type { AccessError, ActionResult, ItemContent, Viewer, ViewerCode } from '../access'
import { SIGNED_OUT_VIEWER } from '../access'
import { LEGACY_EXPANSION_CUTOFF } from '../config'
import { LIBRARY, findItem, isLockable, expandUnlocks, legacyCourse } from '../library'
import { currentUser } from '../lib/session'
import type { UserInfo } from '../lib/session'
import type { CodeDoc, UnlockDoc } from './db'
import { getCode, getOrCreateCode, listUnlocks, normalizeCode, recordPurchaseUnlock, redeem, takeRedeemAttempt } from './db'
import { isStaff } from './staff'
import { isPaymentId, paymentProvesPurchase, whopStanding } from './whop'
import type { WhopStanding } from './whop'

const LOCKABLE_SLUGS = LIBRARY.filter((i) => !i.unlocked).map((i) => i.slug)

function toCode(doc: { data: CodeDoc } | null): ViewerCode | null {
  if (!doc) return null
  const { code, uses_allowed, uses_used, redeemed_slugs } = doc.data
  return {
    code,
    usesAllowed: uses_allowed,
    usesUsed: uses_used,
    usesLeft: Math.max(0, uses_allowed - uses_used),
    redeemed: redeemed_slugs ?? [],
  }
}

/** Re-checked payments, so a refund or dispute takes away a purchase unlock within a few minutes. */
const PAYMENT_TTL_MS = 5 * 60 * 1000
const paymentChecks = new Map<string, { ok: boolean; expires: number }>()

async function paymentStillGood(paymentId: string, userId: string, slug: string): Promise<boolean> {
  const key = `${userId}:${paymentId}:${slug}`
  const hit = paymentChecks.get(key)
  if (hit && hit.expires > Date.now()) return hit.ok
  const ok = await paymentProvesPurchase(paymentId, userId, slug)
  if (paymentChecks.size > 2000) paymentChecks.clear()
  paymentChecks.set(key, { ok, expires: Date.now() + PAYMENT_TTL_MS })
  return ok
}

/**
 * Everything the page may know about the signed-in visitor, resolved on the server from the session,
 * the Whop API (with the company key) and the database. The browser never sends a user id.
 */
async function buildViewer(user: UserInfo | null): Promise<{ viewer: Viewer; standing: WhopStanding | null }> {
  if (!user) return { viewer: SIGNED_OUT_VIEWER, standing: null }

  const notices: string[] = []
  const staffCheck = isStaff(user.sub)
  let standing: WhopStanding | null = null
  try {
    standing = await whopStanding(user.sub)
  } catch {
    notices.push('We couldn’t check your Whop memberships just now, so some unlocks may be missing. Refresh to try again.')
  }

  let rows: UnlockDoc[] = []
  let code: ViewerCode | null = null
  let dbOk = true
  try {
    const [unlocks, codeDoc] = await Promise.all([listUnlocks(user.sub), getCode(user.sub)])
    rows = unlocks.map((u) => u.data).filter((u) => u.user_id === user.sub)
    code = toCode(codeDoc)
  } catch (error) {
    dbOk = false
    console.error('[db] read failed', error instanceof Error ? error.message : error)
    notices.push('Codes and code unlocks are stored in the Quiz Forge database, which isn’t reachable right now.')
  }

  const purchased = standing?.purchased ?? []
  if (dbOk) {
    const recorded = new Set(rows.map((r) => r.item_slug))
    for (const slug of purchased.filter((s) => !recorded.has(s) && isLockable(s))) {
      await recordPurchaseUnlock(user.sub, slug).catch(() => {})
    }
  }

  // A code unlock is permanent. A purchase unlock counts only while Whop still backs it: a held membership
  // of the item's plan, or its recorded payment is still paid and not refunded or disputed.
  const verified: string[] = []
  for (const row of rows) {
    if (!isLockable(row.item_slug)) continue
    if (row.source === 'code') verified.push(row.item_slug)
    else if (purchased.includes(row.item_slug)) verified.push(row.item_slug)
    else if (row.payment_id && isPaymentId(row.payment_id)) {
      const ok = await paymentStillGood(row.payment_id, user.sub, row.item_slug).catch(() => false)
      if (ok) verified.push(row.item_slug)
    }
  }

  const staff = await staffCheck
  // Only legacy items recorded or bought before bundles went on sale expand to a whole subject.
  const cutoff = Date.parse(LEGACY_EXPANSION_CUTOFF)
  const boughtAt = standing?.purchasedAt ?? {}
  const before = (iso?: string) => !!iso && Date.parse(iso) < cutoff
  const recordedBefore = new Set(rows.filter((r) => before(r.created_at)).map((r) => r.item_slug))
  const legacyEligible = (slug: string) => recordedBefore.has(slug) || before(boughtAt[slug])
  const unlocked = staff ? LOCKABLE_SLUGS : expandUnlocks([...verified, ...purchased], legacyEligible).filter(isLockable)
  const member = staff || !!standing?.community

  return {
    standing,
    viewer: {
      user: {
        id: user.sub,
        name: user.name || user.preferred_username || 'Whop user',
        username: user.preferred_username ?? null,
        avatar: user.picture ?? null,
        email: user.email ?? null,
      },
      staff,
      member,
      unlocked,
      code,
      notice: staff ? null : (notices[0] ?? null),
    },
  }
}

const fail = (error: AccessError, viewer: Viewer): ActionResult => ({ ok: false, error, viewer })

const record = (data: unknown): Record<string, unknown> => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid request')
  return data as Record<string, unknown>
}

const slugShape = (value: unknown): string => {
  if (typeof value !== 'string' || !/^[a-z0-9-]{1,32}$/.test(value)) throw new Error('Invalid request')
  return value
}

/** A slug that names a lockable library item, or the request is rejected before the handler runs. */
const lockableSlug = (value: unknown): string => {
  const slug = slugShape(value)
  if (!isLockable(slug) || legacyCourse(slug)) throw new Error('Invalid request')
  return slug
}

export const getViewer = createServerFn({ method: 'GET' }).handler(async (): Promise<Viewer> => {
  const user = await currentUser()
  return (await buildViewer(user)).viewer
})

/** Issues the member's one code on first open; afterwards just returns it. */
export const openMyCode = createServerFn({ method: 'POST' }).handler(async (): Promise<ActionResult> => {
  const user = await currentUser()
  if (!user) return fail('signed_out', SIGNED_OUT_VIEWER)

  const { viewer, standing } = await buildViewer(user)
  if (!standing && !viewer.member) return fail('unavailable', viewer)
  if (!viewer.member) return fail('not_member', viewer)

  try {
    const doc = await getOrCreateCode(user.sub)
    return { ok: true, viewer: { ...viewer, code: toCode(doc) } }
  } catch (error) {
    console.error('[db] code issue failed', error instanceof Error ? error.message : error)
    return fail('unavailable', viewer)
  }
})

export const redeemCode = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    const d = record(data)
    if (typeof d.code !== 'string' || d.code.length > 40) throw new Error('Invalid request')
    return { slug: lockableSlug(d.slug), code: d.code }
  })
  .handler(async ({ data }): Promise<ActionResult> => {
    const user = await currentUser()
    if (!user) return fail('signed_out', SIGNED_OUT_VIEWER)

    const { viewer, standing } = await buildViewer(user)
    if (viewer.unlocked.includes(data.slug)) return fail('already_unlocked', viewer)
    if (!standing && !viewer.member) return fail('unavailable', viewer)
    if (!viewer.member) return fail('not_member', viewer)

    try {
      if (!(await takeRedeemAttempt(user.sub))) return fail('rate_limited', viewer)
    } catch (error) {
      console.error('[db] rate limit failed', error instanceof Error ? error.message : error)
      return fail('unavailable', viewer)
    }

    const code = normalizeCode(data.code)
    if (!code) return fail('invalid', viewer)

    try {
      const outcome = await redeem(user.sub, code, data.slug)
      const fresh = (await buildViewer(user)).viewer
      return outcome.ok ? { ok: true, viewer: fresh, usesLeft: outcome.usesLeft } : fail(outcome.error, fresh)
    } catch (error) {
      console.error('[db] redeem failed', error instanceof Error ? error.message : error)
      return fail('unavailable', viewer)
    }
  })

/**
 * Unlocks a bought item only after the Whop API confirms it: a held membership of the item's plan, or a paid,
 * unrefunded, undisputed payment for that plan that belongs to this user.
 */
export const confirmPurchase = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    const d = record(data)
    if (d.paymentId !== undefined && (typeof d.paymentId !== 'string' || !isPaymentId(d.paymentId))) throw new Error('Invalid request')
    return { slug: lockableSlug(d.slug), paymentId: d.paymentId as string | undefined }
  })
  .handler(async ({ data }): Promise<ActionResult> => {
    const user = await currentUser()
    if (!user) return fail('signed_out', SIGNED_OUT_VIEWER)

    const { viewer, standing } = await buildViewer(user)
    if (viewer.unlocked.includes(data.slug)) return { ok: true, viewer }

    let paid = !!standing?.purchased.includes(data.slug)
    try {
      if (!paid && data.paymentId) paid = await paymentProvesPurchase(data.paymentId, user.sub, data.slug)
    } catch {
      return fail('unavailable', viewer)
    }
    if (!paid) return fail(standing ? 'not_paid' : 'unavailable', viewer)

    try {
      await recordPurchaseUnlock(user.sub, data.slug, data.paymentId)
    } catch (error) {
      console.error('[db] purchase unlock write failed', error instanceof Error ? error.message : error)
    }
    const fresh = (await buildViewer(user)).viewer
    return {
      ok: true,
      viewer: { ...fresh, unlocked: [...new Set([...fresh.unlocked, data.slug])] },
    }
  })

/** On the server-rendered item page (not a client RPC), a locked item answers 403. */
function markForbidden() {
  try {
    if (new URL(getRequest().url).pathname.startsWith('/library/')) setResponseStatus(403)
  } catch {}
}

/**
 * The item page. Runs on every SSR render and every client navigation, and checks access each time.
 * Content is loaded from the server-only module only after the check passes.
 */
export const getItemPage = createServerFn({ method: 'GET' })
  .validator((data: unknown) => ({ slug: slugShape(record(data).slug) }))
  .handler(async ({ data }): Promise<{ viewer: Viewer; unlocked: boolean; content: ItemContent | null }> => {
    const item = findItem(data.slug)
    if (!item) throw notFound()

    const user = await currentUser()
    const { viewer } = await buildViewer(user)
    const unlocked = item.unlocked || viewer.unlocked.includes(item.slug)
    if (!unlocked) {
      markForbidden()
      return { viewer, unlocked: false, content: null }
    }

    const { lessonContent } = await import('./content.server')
    return { viewer, unlocked: true, content: await lessonContent(item.slug) }
  })

/** Cumulative tests contain only topic bundles authorized for this visitor. */
export const getCoursePage = createServerFn({method:'GET'})
 .validator((data:unknown)=>{const id=record(data).id;if(typeof id!=='string'||!/^\d{5}$/.test(id))throw new Error('Invalid course');return {id}})
 .handler(async({data})=>{
  const {COURSES,courseBundles}=await import('../curriculum/catalog')
  if(!COURSES.some(c=>c.id===data.id))throw notFound()
  const {viewer}=await buildViewer(await currentUser())
  const allowed=courseBundles(data.id).filter(b=>viewer.unlocked.includes(b.slug))
  const {lessonContent}=await import('./content.server')
  return {viewer,lessons:await Promise.all(allowed.map(b=>lessonContent(b.slug)))}
 })
