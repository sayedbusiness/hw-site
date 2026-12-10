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

/** "Quiz Forge Study Library": one $5 one-time plan per library item (plan metadata carries item_slug). */
export const LIBRARY_PRODUCT_ID = 'prod_9ykCA5YLCp9RK'

export const ITEM_PRICE_USD = 5

/** Quiz Forge membership prices as set on Whop (prod_GXKrleKizkDHl). Update here if they change on Whop. */
export const MEMBERSHIP_ONE_TIME_USD = 12
export const MEMBERSHIP_MONTHLY_USD = 15

export const SITE_URL = 'https://quiz-forge.whop.site'

export const PLAN_IDS: Record<string, string> = {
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

/** Each community member gets one code, ever, good for this many unlocks. */
export const CODE_USES = 2
