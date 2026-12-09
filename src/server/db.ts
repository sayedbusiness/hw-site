import { DatabaseError, database, identityToken } from 'whop-database/server'

import { CODE_USES } from '../config'

/**
 * On Whop hosting `database()` needs nothing. A dev server is not Whop hosting, so it only works there
 * when someone sets WHOP_DATABASE_KEY (an API key of this app with `identity_token:create`).
 */
export function db() {
  const key = process.env.WHOP_DATABASE_KEY
  return database(key ? { token: identityToken(key) } : {})
}

export { DatabaseError }

export type CodeDoc = {
  user_id: string
  code: string
  uses_allowed: number
  uses_used: number
  redeemed_slugs: string[]
  created_at: string
}

export type UnlockDoc = {
  user_id: string
  item_slug: string
  source: 'code' | 'purchase'
  created_at: string
  code?: string
  payment_id?: string
}

/** codes: one document per user, id = user id, so a second code can never be issued. */
export const CODES = 'codes'
/** code_index: id = the code itself, so every code is unique and maps back to its owner. */
export const CODE_INDEX = 'code_index'
/** unlocks: id = user id + slug, so one item unlocks once per user. */
export const UNLOCKS = 'unlocks'

export const unlockId = (userId: string, slug: string) => `${userId}--${slug}`

/** Unambiguous: no 0/O, 1/I/L. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

function randomBlock(length: number): string {
  let out = ''
  // Rejection sampling keeps every character equally likely.
  const limit = 256 - (256 % ALPHABET.length)
  while (out.length < length) {
    for (const b of crypto.getRandomValues(new Uint8Array(length * 2))) {
      if (b < limit && out.length < length) out += ALPHABET[b % ALPHABET.length]
    }
  }
  return out
}

export function generateCode(): string {
  return `QF-${randomBlock(4)}-${randomBlock(4)}`
}

/** Accepts `qf-abcd-efgh`, `QFABCDEFGH`, stray spaces; returns the canonical form or null. */
export function normalizeCode(input: string): string | null {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (!/^QF[A-Z0-9]{8}$/.test(raw)) return null
  const body = raw.slice(2)
  if ([...body].some((c) => !ALPHABET.includes(c))) return null
  return `QF-${body.slice(0, 4)}-${body.slice(4)}`
}

export async function getCode(userId: string) {
  return db().collection<CodeDoc>(CODES).get(userId)
}

/** Returns the user's code, creating it the first time. Never creates a second one. */
export async function getOrCreateCode(userId: string) {
  const database = db()
  const existing = await database.collection<CodeDoc>(CODES).get(userId)
  if (existing) return existing

  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateCode()
    try {
      const created = await database.transaction(async (tx) => {
        if (await tx.collection<CodeDoc>(CODES).get(userId)) return 'exists' as const
        if (await tx.collection(CODE_INDEX).get(code)) return 'collision' as const
        tx.collection(CODE_INDEX).insert({ user_id: userId }, { id: code })
        tx.collection<CodeDoc>(CODES).insert(
          {
            user_id: userId,
            code,
            uses_allowed: CODE_USES,
            uses_used: 0,
            redeemed_slugs: [],
            created_at: new Date().toISOString(),
          },
          { id: userId },
        )
        return 'created' as const
      })
      if (created !== 'collision') break
    } catch (error) {
      // A concurrent first open won the insert; read theirs below.
      if (error instanceof DatabaseError && error.type === 'conflict') break
      throw error
    }
  }
  return database.collection<CodeDoc>(CODES).get(userId)
}

export async function listUnlocks(userId: string) {
  return db().collection<UnlockDoc>(UNLOCKS).where('user_id', '==', userId).limit(100).list()
}

/** Idempotent: a second write for the same user and item is a no-op. */
export async function recordPurchaseUnlock(userId: string, slug: string, paymentId?: string) {
  try {
    await db()
      .collection<UnlockDoc>(UNLOCKS)
      .insert(
        {
          user_id: userId,
          item_slug: slug,
          source: 'purchase',
          created_at: new Date().toISOString(),
          ...(paymentId ? { payment_id: paymentId } : {}),
        },
        { id: unlockId(userId, slug) },
      )
  } catch (error) {
    if (error instanceof DatabaseError && error.type === 'conflict') return
    throw error
  }
}

/** rate_limits: one window document per user and action. Server-only collection (default access). */
export const RATE_LIMITS = 'rate_limits'

type RateDoc = { user_id: string; window_start: number; count: number }

export const REDEEM_LIMIT = 10
export const REDEEM_WINDOW_MS = 10 * 60 * 1000

/**
 * Counts one code attempt for the user and says whether it may go ahead: at most REDEEM_LIMIT per
 * REDEEM_WINDOW_MS. Shared through the database, so every Worker isolate sees the same count.
 */
export async function takeRedeemAttempt(userId: string): Promise<boolean> {
  const id = `redeem--${userId}`
  const now = Date.now()
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await db().transaction(async (tx) => {
        const limits = tx.collection<RateDoc>(RATE_LIMITS)
        const doc = await limits.get(id)
        if (!doc) {
          limits.insert({ user_id: userId, window_start: now, count: 1 }, { id })
          return true
        }
        if (now - doc.data.window_start >= REDEEM_WINDOW_MS) {
          limits.update(id, { window_start: now, count: 1 })
          return true
        }
        if (doc.data.count >= REDEEM_LIMIT) return false
        limits.update(id, { count: doc.data.count + 1 })
        return true
      })
    } catch (error) {
      if (error instanceof DatabaseError && error.type === 'conflict') continue
      throw error
    }
  }
  return false
}

export type RedeemOutcome =
  | { ok: true; usesLeft: number }
  | { ok: false; error: 'invalid' | 'used_up' | 'already_unlocked' }

/**
 * Spends one use of the owner's code on one item. The read-check-write runs in one transaction:
 * if another redemption changes the code first, this one re-runs against the new count, so
 * concurrent calls can never spend more than `uses_allowed`. Only the caller's own code document is
 * read, so a code that exists for someone else answers exactly like one that does not exist.
 */
export async function redeem(userId: string, code: string, slug: string): Promise<RedeemOutcome> {
  return db().transaction(async (tx): Promise<RedeemOutcome> => {
    const doc = await tx.collection<CodeDoc>(CODES).get(userId)
    if (!doc || doc.data.code !== code) return { ok: false, error: 'invalid' }

    const id = unlockId(userId, slug)
    if (await tx.collection<UnlockDoc>(UNLOCKS).get(id)) return { ok: false, error: 'already_unlocked' }
    if (doc.data.redeemed_slugs.includes(slug)) return { ok: false, error: 'already_unlocked' }

    const used = doc.data.uses_used
    if (used >= doc.data.uses_allowed) return { ok: false, error: 'used_up' }

    tx.collection<CodeDoc>(CODES).update(userId, {
      uses_used: used + 1,
      redeemed_slugs: [...doc.data.redeemed_slugs, slug],
    })
    tx.collection<UnlockDoc>(UNLOCKS).insert(
      { user_id: userId, item_slug: slug, source: 'code', code, created_at: new Date().toISOString() },
      { id },
    )
    return { ok: true, usesLeft: doc.data.uses_allowed - used - 1 }
  })
}
