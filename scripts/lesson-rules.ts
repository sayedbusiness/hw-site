/**
 * Lesson validation. `errors` must be empty for every file (drafts included). `gate` lists what keeps a lesson from
 * being published; a lesson with status "published" must have an empty gate.
 */
import { parseNumber } from '../src/curriculum/assessment'
import { compile } from '../src/curriculum/expr'
import type { Block, Graph, Lesson, TableData } from '../src/curriculum/types'
import { mapRich, plainErrors, richHtml } from '../src/server/rich'

export const DEPARTMENTS = [
  'Career Technical Education',
  'Electives',
  'English',
  'Health',
  'History/Social Science',
  'Mathematics',
  'Physical Education',
  'Science',
  'Visual/Performing Arts',
  'World Language',
]

export const GATE = {
  sections: 4,
  words: 1200,
  keyTerms: 6,
  summary: 4,
  objectives: 3,
  questions: 20,
  perSection: 3,
  foundation: 3,
  application: 4,
  reasoning: 4,
  explanationChars: 40,
}

// Choices are shuffled, so an option may never point at another option's position or at "the others".
const POSITIONAL = /\b(all|none|both|neither) of (the )?(above|these|the above)\b|\bboth [a-e] and [a-e]\b|\b[a-e] and [a-e] only\b|\boption [a-e]\b/i

const words = (s: string) => s.replace(/\\[([][\s\S]*?\\[)\]]/g, ' m ').split(/\s+/).filter(Boolean).length

export function guideWords(l: Lesson): number {
  let n = 0
  for (const s of l.sections) {
    for (const b of s.blocks) {
      if (b.type === 'text') n += words(b.text)
      else if (b.type === 'list') n += words(b.items.join(' '))
      else if (b.type === 'callout') n += words(b.text)
      else if (b.type === 'example') n += words([b.prompt, ...b.steps, b.answer].join(' '))
      else if (b.type === 'terms') n += words(b.items.map((t) => t.term + ' ' + t.definition).join(' '))
      else if (b.type === 'table') n += words(b.table.rows.flat().join(' '))
    }
    n += words(s.pitfalls.join(' '))
  }
  n += words(l.keyTerms.map((t) => t.term + ' ' + t.definition).join(' ')) + words(l.summary.join(' '))
  return n
}

function checkTable(t: TableData | undefined, where: string, errors: string[]) {
  if (!t || !Array.isArray(t.columns) || !t.columns.length || !Array.isArray(t.rows) || !t.rows.length)
    return errors.push(`${where}: table needs columns and rows`)
  t.rows.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== t.columns.length) errors.push(`${where}: table row ${i + 1} has ${r?.length} cells, expected ${t.columns.length}`)
  })
}

function checkGraph(g: Graph | undefined, where: string, errors: string[]) {
  if (!g || typeof g.caption !== 'string' || !g.caption) return errors.push(`${where}: graph needs a caption`)
  errors.push(...plainErrors(g.caption).map((e) => `${where}: ${e}`))
  for (const k of ['xMin', 'xMax', 'yMin', 'yMax'] as const)
    if (!Number.isFinite(g[k])) errors.push(`${where}: graph ${k} must be a number`)
  if (!(g.xMin < g.xMax) || !(g.yMin < g.yMax)) errors.push(`${where}: graph window is empty`)
  const params = g.params ?? []
  for (const p of params) {
    if (!/^[a-z]$/.test(p.name) || p.name === 'x' || p.name === 'e')
      errors.push(`${where}: param name "${p.name}" must be one letter other than x and e`)
    if (!(p.min < p.max) || !(p.step > 0) || !(p.value >= p.min && p.value <= p.max))
      errors.push(`${where}: param ${p.name} needs min < max, step > 0 and min ≤ value ≤ max`)
  }
  if (!Array.isArray(g.functions) || (!g.functions.length && !g.points?.length))
    errors.push(`${where}: graph needs functions or points`)
  for (const f of g.functions ?? []) {
    try {
      compile(f.expr, ['x', ...params.map((p) => p.name)])
    } catch (e) {
      errors.push(`${where}: expression "${f.expr}": ${(e as Error).message}`)
    }
  }
  for (const p of g.points ?? []) if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) errors.push(`${where}: point needs numeric x and y`)
}

function checkBlock(b: Block, where: string, errors: string[]) {
  const str = (v: unknown, name: string) => {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${where}: ${b.type} needs ${name}`)
  }
  switch (b?.type) {
    case 'text':
      return str(b.text, 'text')
    case 'list':
      if (!Array.isArray(b.items) || b.items.length < 2) errors.push(`${where}: list needs at least 2 items`)
      return
    case 'table':
      return checkTable(b.table, where, errors)
    case 'callout':
      if (!['key', 'tip', 'warning'].includes(b.tone)) errors.push(`${where}: callout tone must be key, tip or warning`)
      return str(b.text, 'text')
    case 'math':
      return str(b.tex, 'tex')
    case 'example':
      str(b.prompt, 'a prompt')
      str(b.answer, 'an answer')
      if (!Array.isArray(b.steps) || !b.steps.length) errors.push(`${where}: example needs steps`)
      return
    case 'graph':
      return checkGraph(b.graph, where, errors)
    case 'terms':
      if (!Array.isArray(b.items) || !b.items.length) errors.push(`${where}: terms need items`)
      return
    default:
      errors.push(`${where}: unknown block type ${JSON.stringify((b as { type?: unknown })?.type)}`)
  }
}

export function validateLesson(l: Lesson, courseIds: Set<string>, file?: string) {
  const errors: string[] = []
  const gate: string[] = []
  const need = (ok: unknown, msg: string) => {
    if (!ok) errors.push(msg)
  }

  need(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(l.slug ?? '') && l.slug.length <= 48, `slug "${l.slug}" must be lowercase-hyphenated, ≤ 48 chars`)
  if (file) need(file.endsWith(`/${l.slug}.json`), `file name must be ${l.slug}.json`)
  for (const k of ['title', 'description', 'subject', 'unit'] as const) need(typeof l[k] === 'string' && l[k].trim(), `${k} is required`)
  need(DEPARTMENTS.includes(l.department), `department must be one of: ${DEPARTMENTS.join(', ')}`)
  need(l.status === 'published' || l.status === 'draft', 'status must be "published" or "draft"')
  need(Array.isArray(l.courseIds) && l.courseIds.length, 'courseIds required')
  for (const k of ['prerequisites', 'objectives', 'keyTerms', 'summary', 'sections', 'questions', 'references'] as const)
    need(Array.isArray(l[k]), `${k} must be an array`)
  // Stop only when the shape is wrong (the walks below assume arrays); every other error is collected.
  if (!Array.isArray(l.courseIds) || errors.some((e) => e.endsWith('must be an array'))) return { errors, gate, words: 0 }
  for (const id of l.courseIds) need(courseIds.has(id), `unknown course id ${id}`)

  for (const s of [l.title, l.description, l.unit, l.subject, ...l.objectives, ...l.prerequisites])
    errors.push(...plainErrors(String(s)))
  for (const r of l.references) need(typeof r.label === 'string' && /^https:\/\/\S+$/.test(r.url ?? ''), `reference needs a label and an https url`)

  const sectionIds = new Set<string>()
  for (const s of l.sections) {
    const where = `section ${s.id}`
    need(/^[a-z0-9-]+$/.test(s.id ?? ''), `${where}: id must be lowercase-hyphenated`)
    need(!sectionIds.has(s.id), `${where}: duplicate id`)
    sectionIds.add(s.id)
    need(typeof s.title === 'string' && s.title.trim(), `${where}: title required`)
    errors.push(...plainErrors(s.title ?? '').map((e) => `${where}: ${e}`))
    need(Array.isArray(s.blocks) && s.blocks.length, `${where}: blocks required`)
    need(Array.isArray(s.pitfalls), `${where}: pitfalls must be an array`)
    s.blocks?.forEach((b, i) => checkBlock(b, `${where} block ${i + 1}`, errors))
  }

  const questionIds = new Set<string>()
  for (const q of l.questions) {
    const where = `question ${q.id}`
    need(typeof q.id === 'string' && /^[a-z0-9-]+$/.test(q.id), `${where}: id must be lowercase-hyphenated`)
    need(!questionIds.has(q.id), `${where}: duplicate id`)
    questionIds.add(q.id)
    need(sectionIds.has(q.section), `${where}: unknown section "${q.section}"`)
    need(['foundation', 'application', 'reasoning'].includes(q.difficulty), `${where}: difficulty must be foundation, application or reasoning`)
    need(typeof q.prompt === 'string' && q.prompt.trim(), `${where}: prompt required`)
    need(typeof q.explanation === 'string' && q.explanation.trim(), `${where}: explanation required`)
    need(typeof q.answer === 'string' && q.answer.trim(), `${where}: answer must be a non-empty string`)
    if (q.table) checkTable(q.table, where, errors)
    if (q.graph) checkGraph(q.graph, where, errors)
    if (q.type === 'choice') {
      const c = q.choices ?? []
      need(c.length >= 3 && c.length <= 5, `${where}: 3–5 choices`)
      need(new Set(c).size === c.length, `${where}: duplicate choices`)
      need(c.includes(q.answer), `${where}: answer must exactly match one choice`)
      for (const choice of c) need(!POSITIONAL.test(choice), `${where}: position-dependent choice "${choice}" (choices are shuffled)`)
    } else if (q.type === 'numeric') {
      need(parseNumber(q.answer) !== null, `${where}: numeric answer "${q.answer}" must be a decimal or fraction`)
      need(q.tolerance === undefined || (Number.isFinite(q.tolerance) && q.tolerance >= 0), `${where}: tolerance must be ≥ 0`)
      need(!q.choices, `${where}: numeric questions have no choices`)
    } else if (q.type === 'written') {
      need(Array.isArray(q.rubric) && q.rubric.length >= 2, `${where}: written questions need a rubric with ≥ 2 points`)
    } else {
      errors.push(`${where}: type must be choice, numeric or written`)
    }
  }

  // Every rich-text string must render: no lost backslashes, closed delimiters, LaTeX KaTeX accepts.
  mapRich(l, (s) => {
    if (typeof s !== 'string') {
      errors.push(`non-string text value: ${JSON.stringify(s)?.slice(0, 60)}`)
      return ''
    }
    try {
      richHtml(s)
    } catch (e) {
      errors.push((e as Error).message)
    }
    return s
  })

  // Publish gate.
  const count = guideWords(l)
  const g = (ok: boolean, msg: string) => {
    if (!ok) gate.push(msg)
  }
  g(l.sections.length >= GATE.sections, `needs ≥ ${GATE.sections} sections (has ${l.sections.length})`)
  g(count >= GATE.words, `needs ≥ ${GATE.words} guide words (has ${count})`)
  g(l.keyTerms.length >= GATE.keyTerms, `needs ≥ ${GATE.keyTerms} key terms (has ${l.keyTerms.length})`)
  g(l.summary.length >= GATE.summary, `needs ≥ ${GATE.summary} summary points (has ${l.summary.length})`)
  g(l.objectives.length >= GATE.objectives, `needs ≥ ${GATE.objectives} objectives`)
  g(l.references.length >= 1, 'needs ≥ 1 reference')
  for (const s of l.sections) {
    g(s.blocks.some((b) => b.type === 'example'), `section ${s.id}: needs a worked example`)
    g(s.blocks.some((b) => b.type === 'text'), `section ${s.id}: needs explanatory text`)
    g(s.pitfalls.length >= 1, `section ${s.id}: needs a common mistake`)
    g(s.blocks.every((b) => b.type !== 'example' || b.steps.length >= 2), `section ${s.id}: worked examples need ≥ 2 steps`)
    const n = l.questions.filter((q) => q.section === s.id).length
    g(n >= GATE.perSection, `section ${s.id}: needs ≥ ${GATE.perSection} questions (has ${n})`)
  }
  const by = (d: string) => l.questions.filter((q) => q.difficulty === d).length
  g(l.questions.length >= GATE.questions, `needs ≥ ${GATE.questions} questions (has ${l.questions.length})`)
  g(by('foundation') >= GATE.foundation, `needs ≥ ${GATE.foundation} foundation questions`)
  g(by('application') >= GATE.application, `needs ≥ ${GATE.application} application questions`)
  g(by('reasoning') >= GATE.reasoning, `needs ≥ ${GATE.reasoning} reasoning questions`)
  const short = l.questions.filter((q) => (q.explanation ?? '').length < GATE.explanationChars).length
  g(!short, `${short} explanations are shorter than ${GATE.explanationChars} characters`)
  const odd = l.questions.filter((q) => q.type === 'choice' && q.choices?.length !== 4).length
  g(!odd, `${odd} choice questions do not have exactly 4 options`)

  return { errors, gate, words: count }
}
