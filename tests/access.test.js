import { afterEach, expect, test } from 'bun:test'
import { expandUnlocks } from '../src/library'
import { BUNDLES } from '../src/curriculum/catalog'
import { paymentProvesPurchase, whopStanding } from '../src/server/whop'
const fetchOriginal = globalThis.fetch
afterEach(() => {
  globalThis.fetch = fetchOriginal
})
const FAKE_BUNDLES = [
  { slug: 'bio-x', courseIds: ['04104'], subject: 'Biology' },
  { slug: 'math-x', courseIds: ['03015'], subject: 'Mathematics' },
]
test('a legacy item bought before the cutoff expands to its subject only', () => {
  expect(expandUnlocks(['bio-guide'], () => true, FAKE_BUNDLES).sort()).toEqual(['bio-guide', 'bio-x'])
})
test('a legacy item bought after the cutoff expands to nothing', () => {
  expect(expandUnlocks(['bio-guide'], () => false, FAKE_BUNDLES)).toEqual(['bio-guide'])
})
test('a topic bundle is never expanded', () => {
  expect(expandUnlocks(['bio-x'], () => true, FAKE_BUNDLES)).toEqual(['bio-x'])
})
test('legacy biology guide grants its genuine biology topics and no mathematics', () => {
  const unlocked = expandUnlocks(['bio-guide'], () => true)
  for (const b of BUNDLES.filter((b) => b.courseIds.includes('04104'))) expect(unlocked).toContain(b.slug)
  for (const b of BUNDLES.filter((b) => b.subject === 'Mathematics')) expect(unlocked).not.toContain(b.slug)
  expect(expandUnlocks([], () => true)).toEqual([])
})
test('a library purchase is independent from community code eligibility', async () => {
  globalThis.fetch = async () =>
    Response.json({
      data: [
        {
          id: 'mem_test',
          user_id: 'user_buyer',
          product_id: 'prod_9ykCA5YLCp9RK',
          variant_id: 'plan_pYo3AlUgRl5ZM',
          status: 'completed',
          created_at: '2026-12-01T10:00:00.000Z',
        },
      ],
    })
  expect(await whopStanding('user_buyer')).toEqual({
    community: false,
    purchased: ['bio-guide'],
    purchasedAt: { 'bio-guide': '2026-12-01T10:00:00.000Z' },
  })
})
test('payment proof rejects another buyer, wrong plan, refunds and disputes', async () => {
  const good = {
    id: 'pay_ok',
    status: 'paid',
    substatus: 'succeeded',
    account_id: 'biz_h4InQ3wkqUbUN4',
    variant_id: 'plan_pYo3AlUgRl5ZM',
    user: { id: 'user_buyer' },
  }
  for (const patch of [
    { user: { id: 'user_other' } },
    { variant_id: 'plan_wrong' },
    { status: 'pending' },
    { substatus: 'disputed' },
    { refunded_amount: { amount: '1' } },
    { auto_refunded: true },
    { account_id: 'biz_wrong' },
  ]) {
    globalThis.fetch = async () => Response.json({ ...good, ...patch })
    expect(await paymentProvesPurchase('pay_ok', 'user_buyer', 'bio-guide')).toBe(false)
  }
  globalThis.fetch = async () => Response.json(good)
  expect(await paymentProvesPurchase('pay_ok', 'user_buyer', 'bio-guide')).toBe(true)
})
test('membership reads continue past the first page of purchases', async () => {
  const calls = []
  globalThis.fetch = async (url) => {
    const after = new URL(String(url)).searchParams.get('after')
    calls.push(after)
    return Response.json(
      after
        ? {
            data: [{ id: 'mem_more', user_id: 'user_buyer', product_id: 'prod_GXKrleKizkDHl', status: 'active' }],
            page_info: { has_next_page: false, end_cursor: null },
          }
        : { data: [], page_info: { has_next_page: true, end_cursor: 'cursor2' } },
    )
  }
  expect((await whopStanding('user_buyer')).community).toBe(true)
  expect(calls).toEqual([null, 'cursor2'])
})
