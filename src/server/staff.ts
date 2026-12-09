import { BUSINESS_ID, STAFF_USER_IDS } from '../config'
import { api } from './whop'

/** How long a team lookup is reused. Memory only: each Worker isolate keeps its own copy. */
const TTL_MS = 60_000

type AuthorizedUser = { user?: { id: string } | null; user_id?: string | null }
type Page<T> = { data: T[]; page_info?: { end_cursor?: string | null; has_next_page?: boolean } }

let team: { ids: Set<string>; expires: number } | null = null
let teamInFlight: Promise<Set<string>> | null = null
const adminCache = new Map<string, { admin: boolean; expires: number }>()

/** Owner and every authorized team member of the business. Company data, so one shared cache is safe. */
async function teamIds(): Promise<Set<string>> {
  if (team && team.expires > Date.now()) return team.ids
  teamInFlight ??= (async () => {
    try {
      const ids = new Set<string>()
      let after: string | null | undefined
      for (let page = 0; page < 10; page++) {
        const params = new URLSearchParams({ company_id: BUSINESS_ID, first: '100' })
        if (after) params.set('after', after)
        const res = await api<Page<AuthorizedUser>>(`/authorized_users?${params}`)
        for (const u of res.data) {
          const id = u.user?.id ?? u.user_id
          if (id) ids.add(id)
        }
        if (!res.page_info?.has_next_page || !res.page_info.end_cursor) break
        after = res.page_info.end_cursor
      }
      team = { ids, expires: Date.now() + TTL_MS }
      return ids
    } finally {
      teamInFlight = null
    }
  })()
  return teamInFlight
}

/** Whop's own answer for one user: `admin` on the business means owner or team. */
async function isBusinessAdmin(userId: string): Promise<boolean> {
  const hit = adminCache.get(userId)
  if (hit && hit.expires > Date.now()) return hit.admin
  const res = await api<{ has_access: boolean; access_level: string }>(
    `/users/${encodeURIComponent(userId)}/access/${BUSINESS_ID}`,
  )
  const admin = res.access_level === 'admin'
  if (adminCache.size > 1000) adminCache.clear()
  adminCache.set(userId, { admin, expires: Date.now() + TTL_MS })
  return admin
}

/**
 * True when the verified user is the owner or an authorized team member of BUSINESS_ID. Call it only with a
 * user id from the session (`currentUser().sub`), never with anything the browser sent.
 */
export async function isStaff(userId: string): Promise<boolean> {
  if (!/^user_[A-Za-z0-9]+$/.test(userId)) return false
  if (STAFF_USER_IDS.includes(userId)) return true
  try {
    return (await teamIds()).has(userId)
  } catch {
    // The team list needs a permission the app key may not hold; the access endpoint does not.
  }
  try {
    return await isBusinessAdmin(userId)
  } catch {
    return false
  }
}
