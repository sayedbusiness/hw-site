/**
 * Creates one one-time Whop variant (plan) per PUBLISHED topic bundle that has none yet, and records the ids in
 * src/curriculum/plans.json. Dry run by default; pass --apply to create. Safe to re-run:
 *   - bundles already in plans.json are skipped;
 *   - each create carries the idempotency key qf-bundle-<slug>, so a retried or interrupted run cannot double-create;
 *   - plans.json is written after every success, so a crash loses nothing.
 * Never touches community pricing, legacy plans or any existing variant.
 *
 *   bun scripts/provision-plans.ts            show what would be created
 *   bun scripts/provision-plans.ts --apply    create them
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { LIBRARY_PRODUCT_ID, bundlePrice } from '../src/config'
import type { BundleMeta } from '../src/curriculum/types'

const ACCOUNT_ID = 'biz_h4InQ3wkqUbUN4'
const root = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const bundles: BundleMeta[] = JSON.parse(readFileSync(root('src/curriculum/bundles.json'), 'utf8'))
const plansFile = root('src/curriculum/plans.json')
const plans: Record<string, string> = JSON.parse(readFileSync(plansFile, 'utf8'))
const apply = process.argv.includes('--apply')

/** Whop variant titles are limited to 30 characters. */
function shortTitle(title: string) {
  if (title.length <= 30) return title
  const cut = title.slice(0, 29)
  return (cut.includes(' ') ? cut.slice(0, cut.lastIndexOf(' ')) : cut).replace(/[\s,:;–-]+$/, '') + '…'
}

const todo = bundles.filter((b) => !plans[b.slug])
console.log(`${bundles.length} published bundles, ${bundles.length - todo.length} already have plans, ${todo.length} to create.`)

for (const b of todo) {
  const args = [
    'variants', 'create',
    '--account_id', ACCOUNT_ID,
    '--product_id', LIBRARY_PRODUCT_ID,
    '--title', shortTitle(b.title),
    '--description', `${b.subject}: ${b.title}. Study guide + matching practice test, one-time purchase.`,
    '--billing_type', 'one_time',
    '--initial_price', String(bundlePrice(b.format)),
    '--currency', 'usd',
    '--unlimited_stock',
    '--visibility', 'visible',
    '--metadata', JSON.stringify({ item_slug: b.slug, bundle_slug: b.slug }),
    '--idempotency-key', `qf-bundle-${b.slug}`,
    '--format', 'json',
  ]
  if (!apply) {
    console.log(`would create: ${b.slug} → "${shortTitle(b.title)}" $${bundlePrice(b.format)}`)
    continue
  }
  const run = spawnSync('whop', args, { encoding: 'utf8' })
  const out = run.stdout ?? ''
  const id = /"id"\s*:\s*"(plan_[A-Za-z0-9]+)"/.exec(out)?.[1]
  if (run.status !== 0 || !id) {
    console.error(`✗ ${b.slug}: ${(run.stderr ?? '').slice(0, 400) || out.slice(0, 400)}`)
    process.exitCode = 1
    continue
  }
  plans[b.slug] = id
  writeFileSync(plansFile, JSON.stringify(plans, null, 2) + '\n')
  console.log(`✓ ${b.slug} → ${id}`)
}
