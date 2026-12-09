/**
 * Security model
 *
 * - Identity: Whop OAuth (PKCE + state). The access and refresh tokens live only in HttpOnly, Secure,
 *   SameSite=Lax cookies, sealed with AES-GCM when SESSION_SECRET is set (src/lib/session.ts). Every request
 *   resolves the user again from Whop's userinfo endpoint; the browser never sends a user id or a role.
 * - Access is decided on the server, per request, in src/server/fns.ts. A lockable item opens only for:
 *   staff (owner or authorized team member of the business, checked live with the Whop API and backed by
 *   STAFF_USER_IDS), a code unlock recorded in the database, or a purchase the Whop API confirms is paid,
 *   not refunded or disputed, made by this user, for that item's plan.
 * - Study content lives in src/server/content.server.ts, which the build refuses to bundle for the browser.
 *   It is loaded only after the access check passes; src/library.ts holds public card copy only.
 * - Gated and session-dependent responses are `Cache-Control: private, no-store`; /library/* is
 *   `X-Robots-Tag: noindex`; locked item pages answer 403 and unknown slugs 404 (src/start.ts, $slug route).
 * - Code redemption is transactional and limited to REDEEM_LIMIT attempts per user per window, and its
 *   errors never say whether a code exists for someone else.
 *
 * Everything below is the shape the server sends to the browser. Nothing here is trusted by the server.
 */

export type ViewerUser = {
  id: string
  name: string
  username: string | null
  avatar: string | null
  email: string | null
}

export type ViewerCode = {
  code: string
  usesAllowed: number
  usesUsed: number
  usesLeft: number
  redeemed: string[]
}

export type Viewer = {
  user: ViewerUser | null
  /** Owner or team member of the business: everything is unlocked. Display only; the server re-checks. */
  staff: boolean
  /** Holds the community product or bought any library item, checked with the Whop API. */
  member: boolean
  /** Lockable item slugs this user may open (code, purchase or staff). */
  unlocked: string[]
  /** The user's one code, if it has been issued. */
  code: ViewerCode | null
  /** Something could not be checked right now (shown as a note, never as an unlock). */
  notice: string | null
}

export type ItemContent = {
  heading: string
  intro: string
  outline: string[]
  note: string
}

export type AccessError =
  | 'signed_out'
  | 'not_member'
  | 'invalid'
  | 'used_up'
  | 'already_unlocked'
  | 'no_code'
  | 'not_lockable'
  | 'not_paid'
  | 'rate_limited'
  | 'unavailable'

export type ActionResult = { ok: true; viewer: Viewer; usesLeft?: number } | { ok: false; error: AccessError; viewer: Viewer }

export const ERROR_MESSAGES: Record<AccessError, string> = {
  signed_out: 'Sign in with Whop first. Codes, unlocks and purchases are tied to your Whop account.',
  not_member: 'Free codes are for Quiz Forge community members. Join the community (it’s free), then come back.',
  invalid: 'That code isn’t valid for your account. Check it reads like QF-XXXX-XXXX and is the code issued to you.',
  used_up: 'Your code has been used twice already, so it can’t unlock anything else. You can still buy this one for $5.',
  already_unlocked: 'You’ve already unlocked this one. Open it from the library.',
  no_code: 'You don’t have a code yet. Open “My free codes” to get yours.',
  not_lockable: 'This item is free for everyone, no code needed.',
  not_paid: 'We couldn’t find a completed payment for this item on your Whop account yet. If you just paid, wait a few seconds and try again.',
  rate_limited: 'Too many code attempts. Please wait a few minutes and try again.',
  unavailable: 'We couldn’t reach the access service just now. Please try again in a moment.',
}

export const SIGNED_OUT_VIEWER: Viewer = { user: null, staff: false, member: false, unlocked: [], code: null, notice: null }

export const loginHref = (redirectTo: string) => `/api/oauth/login?redirect_to=${encodeURIComponent(redirectTo)}`
