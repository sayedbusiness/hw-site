import { ITEM_PRICE_USD } from './config'

export type ItemKind = 'Study guide' | 'Practice test'

export type Item = {
  slug: string
  subject: string
  title: string
  kind: ItemKind
  description: string
  count: string
  price: number
  /** Free and open to everyone, signed in or not. Everything else needs a code or a purchase. */
  unlocked: boolean
  href: string
}

const item = (i: Omit<Item, 'price' | 'href'> & { href?: string }): Item => ({
  price: ITEM_PRICE_USD,
  href: i.href ?? `/library/${i.slug}`,
  ...i,
})

/** The one source of truth for the library: cards, item pages, plans and unlock checks all read this. */
export const LIBRARY: Item[] = [
  item({ slug: 'bio-test', subject: 'Biology', title: 'Biology practice test', kind: 'Practice test', description: 'Cells, macromolecules, energy and genetics, with an explanation for every answer.', count: '144 questions', unlocked: true, href: '/biology' }),
  item({ slug: 'bio-guide', subject: 'Biology', title: 'Biology study guide', kind: 'Study guide', description: 'The whole course on cheat cards: cell structure to ecology, diagrams included.', count: '48 pages', unlocked: false }),
  item({ slug: 'chem-test', subject: 'Chemistry', title: 'Chemistry practice test', kind: 'Practice test', description: 'Atomic structure, bonding, stoichiometry and reaction types, fully worked.', count: '120 questions', unlocked: false }),
  item({ slug: 'chem-guide', subject: 'Chemistry', title: 'Chemistry study guide', kind: 'Study guide', description: 'Periodic trends, moles and equilibrium explained step by step.', count: '42 pages', unlocked: false }),
  item({ slug: 'alg-test', subject: 'Algebra', title: 'Algebra 1 practice test', kind: 'Practice test', description: 'Linear equations, inequalities, systems and quadratics with worked solutions.', count: '110 questions', unlocked: false }),
  item({ slug: 'alg-guide', subject: 'Algebra', title: 'Algebra 1 study guide', kind: 'Study guide', description: 'Every rule you need on one page per topic, with common traps flagged.', count: '36 pages', unlocked: false }),
  item({ slug: 'phys-test', subject: 'Physics', title: 'Physics practice test', kind: 'Practice test', description: 'Motion, forces, energy and waves, with the formula behind each answer.', count: '96 questions', unlocked: false }),
  item({ slug: 'phys-guide', subject: 'Physics', title: 'Physics study guide', kind: 'Study guide', description: 'Kinematics to circuits, with free-body diagrams and unit checks.', count: '40 pages', unlocked: false }),
  item({ slug: 'ush-test', subject: 'US History', title: 'US History practice test', kind: 'Practice test', description: 'Colonial era to the modern day, with the context behind every answer.', count: '130 questions', unlocked: false }),
  item({ slug: 'ush-guide', subject: 'US History', title: 'US History study guide', kind: 'Study guide', description: 'Timelines, key documents and turning points, one era at a time.', count: '52 pages', unlocked: false }),
  item({ slug: 'eng-test', subject: 'English', title: 'English reading & grammar test', kind: 'Practice test', description: 'Reading comprehension, grammar and usage, with why each choice is right.', count: '100 questions', unlocked: false }),
  item({ slug: 'eng-guide', subject: 'English', title: 'English essay study guide', kind: 'Study guide', description: 'Thesis, structure and evidence, with annotated sample essays.', count: '30 pages', unlocked: false }),
]

export const SUBJECTS = Array.from(new Set(LIBRARY.map((i) => i.subject)))

export function findItem(slug: string): Item | undefined {
  return LIBRARY.find((i) => i.slug === slug)
}

/** Items that need a code or a purchase. */
export function isLockable(slug: string): boolean {
  const it = findItem(slug)
  return !!it && !it.unlocked
}
