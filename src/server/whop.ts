import { BUSINESS_ID, COMMUNITY_PRODUCT_ID, LIBRARY_PRODUCT_ID, PLAN_IDS } from '../config'

/** Statuses that mean the user holds the membership now. A one-time purchase reads `completed`. */
const HELD_STATUSES = ['active', 'trialing', 'completed', 'canceling']

const API_VERSION = '2026-11-30'

type Membership = {
  id: string
  status: string
  user_id?: string | null
  product_id?: string
  variant_id?: string
  user?: { id: string } | null
  product?: { id: string } | null
  plan?: { id: string } | null
  created_at?: string
}

const memberUser = (m: Membership) => m.user_id ?? m.user?.id ?? null
const memberProduct = (m: Membership) => m.product_id ?? m.product?.id ?? ''
const memberPlan = (m: Membership) => m.variant_id ?? m.plan?.id ?? ''

type Money = { amount: string } | null

type Payment = {
  id: string
  status: string
  substatus?: string | null
  account_id?: string
  variant_id?: string | null
  user?: { id: string } | null
  metadata?: Record<string, string> | null
  refunded_amount?: Money
  auto_refunded?: boolean
  line_items?: { variant_id: string; quantity: number; refunded_quantity?: number }[]
}

/** Substatuses of a `paid` payment that still count. Refunds, open disputes and lost disputes do not. */
const GOOD_SUBSTATUSES = ['succeeded', 'dispute_won', 'dispute_warning_closed', 'resolution_won']

export class WhopApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

/**
 * Called with the app's company key: hosting replaces this Authorization header with it, so it answers for
 * the business, never for the visitor. WHOP_API_KEY only exists on a dev server.
 */
export async function api<T>(path: string): Promise<T> {
  const response = await fetch(`${process.env.WHOP_API_ORIGIN ?? 'https://api.whop.com'}/api/v1${path}`, {
    headers: { 'Api-Version-Date': API_VERSION, Authorization: `Bearer ${process.env.WHOP_API_KEY ?? ''}` },
  })
  if (!response.ok) {
    console.error('[whop] request failed', path.split('?')[0].replace(/(user|pay)_[A-Za-z0-9]+/g, '$1_…'), response.status)
    throw new WhopApiError(`Whop API ${response.status}`, response.status)
  }
  return (await response.json()) as T
}

export type WhopStanding = {
  /** Holds the Quiz Forge community product. */
  community: boolean
  /** Library item slugs the user holds a paid membership for. */
  purchased: string[]
  /** When each purchased slug was first bought (earliest held membership), as an ISO time, if Whop reported it. */
  purchasedAt: Record<string, string>
}

const SLUG_BY_PLAN = Object.fromEntries(Object.entries(PLAN_IDS).map(([slug, plan]) => [plan, slug]))

/** One call: the user's community membership and every library plan they bought. */
export async function whopStanding(userId: string): Promise<WhopStanding> {
  const params = new URLSearchParams({ account_id: BUSINESS_ID, user_id: userId, first: '100' })
  for (const s of HELD_STATUSES) params.append('statuses[]', s)
  for (const p of [COMMUNITY_PRODUCT_ID, LIBRARY_PRODUCT_ID]) params.append('product_ids[]', p)

  const data:Membership[]=[]
  const seen=new Set<string>()
  while(true) {
    const page=await api<{data:Membership[];page_info?:{has_next_page:boolean;end_cursor:string|null}}>(`/memberships?${params}`)
    data.push(...page.data)
    if(!page.page_info?.has_next_page)break
    const cursor=page.page_info.end_cursor
    if(!cursor||seen.has(cursor))throw new Error('Invalid membership pagination')
    seen.add(cursor);params.set('after',cursor)
  }
  const mine = data.filter((m) => memberUser(m) === userId && HELD_STATUSES.includes(m.status))
  const purchasedAt: Record<string, string> = {}
  for (const m of mine) {
    const slug = memberProduct(m) === LIBRARY_PRODUCT_ID ? SLUG_BY_PLAN[memberPlan(m)] : undefined
    if (slug && m.created_at && !(purchasedAt[slug] && purchasedAt[slug] <= m.created_at)) purchasedAt[slug] = m.created_at
  }
  return {
    purchasedAt,
    community: mine.some((m) => memberProduct(m) === COMMUNITY_PRODUCT_ID),
    purchased: [
      ...new Set(
        mine
          .filter((m) => memberProduct(m) === LIBRARY_PRODUCT_ID && SLUG_BY_PLAN[memberPlan(m)])
          .map((m) => SLUG_BY_PLAN[memberPlan(m)]),
      ),
    ],
  }
}

export const isPaymentId = (id: string) => /^pay_[A-Za-z0-9]{1,40}$/.test(id)

/**
 * A payment proves a purchase for `userId` when it is paid and still good (not refunded, auto-refunded or
 * disputed), to this business, for this item's plan, and belongs to that user. The checkout metadata only
 * counts when Whop recorded no buyer at all, so one payment can never unlock a second account.
 */
export async function paymentProvesPurchase(paymentId: string, userId: string, slug: string): Promise<boolean> {
  if (!isPaymentId(paymentId)) return false
  const plan = PLAN_IDS[slug]
  if (!plan) return false

  let payment: Payment
  try {
    payment = await api<Payment>(`/payments/${paymentId}`)
  } catch (error) {
    if (error instanceof WhopApiError && (error.status === 404 || error.status === 400 || error.status === 403)) return false
    throw error
  }

  if (payment.status !== 'paid') return false
  if (!payment.substatus || !GOOD_SUBSTATUSES.includes(payment.substatus)) return false
  if (payment.auto_refunded) return false
  if (payment.refunded_amount && Number(payment.refunded_amount.amount) > 0) return false
  if (payment.account_id !== BUSINESS_ID) return false

  const line = payment.line_items?.find((l) => l.variant_id === plan)
  if (!line && payment.variant_id !== plan) return false
  if (line && (line.refunded_quantity ?? 0) > 0) return false

  if (payment.user?.id) return payment.user.id === userId
  return payment.metadata?.whop_user_id === userId
}
