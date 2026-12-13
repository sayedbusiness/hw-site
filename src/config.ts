import bundlePlans from './curriculum/plans.json'
/** Public Whop ids for Quiz Forge. Nothing here is secret. */

export const APP_ID = 'app_YZbzRSW05l7o3X'
export const BUSINESS_ID = 'biz_h4InQ3wkqUbUN4'

/**
 * Always treated as staff, even when the Whop team lookup is down. The live check (owner and authorized team
 * members of BUSINESS_ID) runs on the server too; this list is only the fallback.
 */
export const STAFF_USER_IDS: readonly string[] = ['user_yWDonn2qVxgMV']

/** Quiz Forge product: a current membership qualifies for the included two-use code. */
export const COMMUNITY_PRODUCT_ID = 'prod_GXKrleKizkDHl'
export const COMMUNITY_URL = 'https://whop.com/quiz-forge/quiz-forge-e7/'
/** The $12 one-time community plan, sold in place on topic pages so a new member's code unlocks that topic at once. */
export const COMMUNITY_PLAN_ONE_TIME = 'plan_BDzTb1KJ8o8kp'

/** "Quiz Forge Study Library": one one-time plan per library item, $5 a topic or $10 a final (plan metadata carries item_slug). */
export const LIBRARY_PRODUCT_ID = 'prod_9ykCA5YLCp9RK'

export const ITEM_PRICE_USD = 5
/** A semester final combines a whole semester's topics into one study guide and one long practice test. */
export const FINAL_PRICE_USD = 10
/** One-time price of a guide + test bundle. */
export const bundlePrice = (format?: 'topic' | 'final') => (format === 'final' ? FINAL_PRICE_USD : ITEM_PRICE_USD)
/** One line every price note uses, so the two prices are always stated the same way. */
export const PRICE_LINE = `topics are $${ITEM_PRICE_USD} and semester finals $${FINAL_PRICE_USD}`

/** Quiz Forge membership prices as set on Whop (prod_GXKrleKizkDHl). Update here if they change on Whop. */
export const MEMBERSHIP_ONE_TIME_USD = 12
export const MEMBERSHIP_MONTHLY_USD = 15

export const SITE_URL = 'https://quiz-forge.whop.site'

export const PLAN_IDS: Record<string, string> = {
  ...bundlePlans,
  'bio-test': 'plan_6VeiXnEozBXV9',
  'bio-guide': 'plan_pYo3AlUgRl5ZM',
  'chem-test': 'plan_QiSn6fJNK60p5',
  'chem-guide': 'plan_pJXmA9RrE7yEW',
  'alg-test': 'plan_J5r08JAe3w8hZ',
  'alg-guide': 'plan_wAv762vwRwEDJ',
  'phys-test': 'plan_PP7OJXETyvuDL',
  'phys-guide': 'plan_o2pdarjdOMQmg',
  'ush-test': 'plan_JOactfcwBr6aF',
  'ush-guide': 'plan_nxB8lrmxtfmEc',
  'eng-test': 'plan_Fyvi6fWlZtjw2',
  'eng-guide': 'plan_YiBsKkAZdkhKf',
}

/**
 * Legacy whole-subject purchases and code unlocks recorded before this moment also unlock that subject's topic bundles;
 * later ones do not. Set it to the moment topic bundles first go on sale, and never move it later.
 */
export const LEGACY_EXPANSION_CUTOFF = '2026-12-13T07:00:00Z'

/** Each community member gets one code, ever, good for this many topic unlocks (one = a study guide and its practice test).
 * Stored per code at creation, so codes issued earlier keep the uses they were issued with. */
export const CODE_USES = 1
