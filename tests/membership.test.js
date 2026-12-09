import { afterEach, expect, test } from 'bun:test'
import { whopStanding } from '../src/server/whop.ts'

const originalFetch = globalThis.fetch
const userId = 'user_member'
afterEach(() => { globalThis.fetch = originalFetch })

function memberships(rows) {
  globalThis.fetch = (async (input) => {
    const url = new URL(String(input))
    const products = url.searchParams.getAll('product_ids[]')
    return Response.json({ data: rows.filter((row) => products.includes(row.product_id)) })
  })
  process.env.WHOP_API_ORIGIN = 'https://api.whop.com'
}

for (const status of ['completed', 'active', 'trialing']) {
  test(`Quiz Forge ${status} membership qualifies`, async () => {
    memberships([{ id: 'mem_test', user_id: userId, product_id: 'prod_GXKrleKizkDHl', status }])
    expect((await whopStanding(userId)).community).toBe(true)
  })
}

test('archived access product does not qualify', async () => {
  memberships([{ id: 'mem_old', user_id: userId, product_id: 'prod_4D45GgB8oErKb', status: 'completed' }])
  expect((await whopStanding(userId)).community).toBe(false)
})

test('another user or expired membership does not qualify', async () => {
  memberships([
    { id: 'mem_other', user_id: 'user_other', product_id: 'prod_GXKrleKizkDHl', status: 'active' },
    { id: 'mem_expired', user_id: userId, product_id: 'prod_GXKrleKizkDHl', status: 'expired' },
  ])
  expect((await whopStanding(userId)).community).toBe(false)
})
