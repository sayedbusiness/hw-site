import { getCookie, setCookie } from '@tanstack/react-start/server'

const COOKIE = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
} as const

/** Whop access tokens last an hour; the refresh cookie is cut to two weeks (Whop allows 30 days). */
const ACCESS_MAX_AGE = 60 * 60
const REFRESH_MAX_AGE = 60 * 60 * 24 * 14

type Token = {
  access_token: string
  refresh_token: string
  expires_in: number
}

const enc = new TextEncoder()
const dec = new TextDecoder()

function b64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64url(value: string): Uint8Array<ArrayBuffer> {
  const s = atob(value.replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

let keyFor: { secret: string; key: Promise<CryptoKey> } | null = null

/** AES-GCM key from the SESSION_SECRET app secret, or null when it is not set. */
function sessionKey(): Promise<CryptoKey> | null {
  const secret = process.env.SESSION_SECRET
  if (!secret) return null
  if (keyFor?.secret !== secret) {
    keyFor = {
      secret,
      key: crypto.subtle
        .digest('SHA-256', enc.encode(secret))
        .then((raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])),
    }
  }
  return keyFor.key
}

/**
 * Seals a cookie value (encrypted and authenticated, bound to the cookie name). Without SESSION_SECRET the
 * Whop token is stored as is: it is still HttpOnly and is verified with Whop on every request.
 */
async function seal(name: string, value: string): Promise<string> {
  const key = sessionKey()
  if (!key) return value
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(name) }, await key, enc.encode(value))
  return `v1.${b64url(iv)}.${b64url(new Uint8Array(ct))}`
}

async function unseal(name: string, value: string | undefined): Promise<string | undefined> {
  if (!value) return undefined
  const key = sessionKey()
  if (!key) return value.startsWith('v1.') ? undefined : value
  const [version, iv, ct] = value.split('.')
  if (version !== 'v1' || !iv || !ct) return undefined
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64url(iv), additionalData: enc.encode(name) },
      await key,
      fromB64url(ct),
    )
    return dec.decode(plain)
  } catch {
    return undefined
  }
}

/** The only place either session cookie is written. */
export async function writeSession(token: Token) {
  const accessAge = Math.max(60, Math.min(Number(token.expires_in) || ACCESS_MAX_AGE, ACCESS_MAX_AGE))
  setCookie('wa', await seal('wa', token.access_token), { ...COOKIE, maxAge: accessAge })
  setCookie('wr', await seal('wr', token.refresh_token), { ...COOKIE, maxAge: REFRESH_MAX_AGE })
}

/** Same attributes as the write, so the browser matches and drops them. */
export function clearSession() {
  for (const name of ['wa', 'wr']) setCookie(name, '', { ...COOKIE, maxAge: 0 })
}

export type UserInfo = {
  sub: string
  name?: string
  preferred_username?: string
  picture?: string
  email?: string
  email_verified?: boolean
}

export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await unseal('wr', getCookie('wr'))
  if (!refreshToken) return null

  const response = await fetch(`${process.env.WHOP_API_ORIGIN}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.APP_ID!,
      refresh_token: refreshToken,
    }),
  })
  if (!response.ok) return null

  const token = (await response.json()) as Token
  await writeSession(token)
  return token.access_token
}

async function fetchUserinfo(accessToken: string): Promise<UserInfo | null> {
  const response = await fetch(`${process.env.WHOP_API_ORIGIN}/oauth/userinfo`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      // Keeps the header above: otherwise the platform replaces it and answers
      // for the company rather than this visitor.
      'x-whop-inject-key': 'none',
    },
  })
  if (!response.ok) return null
  const profile = (await response.json()) as UserInfo
  return typeof profile.sub === 'string' && /^user_[A-Za-z0-9]+$/.test(profile.sub) ? profile : null
}

/** The signed-in visitor, or null. Refreshes once if the token has expired. */
export async function currentUser(): Promise<UserInfo | null> {
  let accessToken = await unseal('wa', getCookie('wa'))
  if (!accessToken) accessToken = (await refreshAccessToken()) ?? undefined
  if (!accessToken) return null

  const profile = await fetchUserinfo(accessToken)
  if (profile) return profile

  const retried = await refreshAccessToken()
  return retried ? await fetchUserinfo(retried) : null
}
