/**
 * Assembles a large bundle (e.g. a semester final) from parts so it can be written and reviewed a section at a time.
 *
 *   bun scripts/build-bundle.ts content/bio-final-semester-1
 *
 * The folder holds meta.json (every Lesson field except sections and questions, plus `dir` and `parts`) and one
 * JSON file per part: { "section": Section, "questions": Question[] }. Parts are joined in `parts` order, question
 * ids are checked for uniqueness and for pointing at their own section, and the result is written to
 * src/server/lessons/<dir>/<slug>.json and validated with the same gate as every other bundle.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Lesson, Question, Section } from '../src/curriculum/types'
import { COURSES } from '../src/curriculum/catalog'
import { validateLesson } from './lesson-rules'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const dir = resolve(process.argv[2] ?? '')
if (!process.argv[2] || !existsSync(join(dir, 'meta.json'))) {
  console.error('usage: bun scripts/build-bundle.ts <folder with meta.json>')
  process.exit(2)
}
const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')) as Omit<Lesson, 'sections' | 'questions'> & {
  dir: string
  parts: string[]
}
const errors: string[] = []
const sections: Section[] = []
const questions: Question[] = []
const ids = new Set<string>()
for (const file of meta.parts) {
  const path = join(dir, file)
  if (!existsSync(path)) {
    errors.push(`missing part ${file}`)
    continue
  }
  const part = JSON.parse(readFileSync(path, 'utf8')) as { section: Section; questions: Question[] }
  sections.push(part.section)
  for (const q of part.questions) {
    if (q.section !== part.section.id) errors.push(`${file}: ${q.id} points at section ${q.section}`)
    if (ids.has(q.id)) errors.push(`${file}: duplicate question id ${q.id}`)
    ids.add(q.id)
    questions.push(q)
  }
}
// Writers list the correct choice first. The site shuffles choices on every attempt, but the stored order is mixed
// too (deterministically, from the question id) so no view of the file shows the answer always in one place.
function seeded(id: string) {
  let h = 2166136261
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296
}
for (const q of questions) {
  if (!q.choices) continue
  const rand = seeded(q.id)
  const c = [...q.choices]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  q.choices = c
}
const { dir: outDir, parts: _parts, ...fields } = meta
const lesson: Lesson = { ...fields, sections, questions }
const out = join(ROOT, 'src/server/lessons', outDir, `${lesson.slug}.json`)
const missingParts = meta.parts.filter((f) => !existsSync(join(dir, f)))
const perSection = sections.map((s) => `${s.id} ${questions.filter((q) => q.section === s.id).length}`).join(', ')
if (missingParts.length) {
  // Not assembled yet: report the parts written so far and any part-level problems, write nothing.
  for (const e of errors.filter((e) => !e.startsWith('missing part'))) console.error('✗', e)
  console.log(`… ${sections.length}/${meta.parts.length} parts, ${questions.length} questions so far (${perSection})`)
  console.log(`  not written yet: ${missingParts.join(', ')}`)
  process.exit(errors.length > missingParts.length ? 1 : 0)
}
const result = validateLesson(lesson, new Set(COURSES.map((c) => c.id)), out)
errors.push(...result.errors)
if (errors.length) {
  for (const e of errors) console.error('✗', e)
  process.exit(1)
}
writeFileSync(out, JSON.stringify(lesson, null, 2) + '\n')
console.log(`✓ ${out.replace(ROOT, '')} [${lesson.status}] ${result.words} words, ${questions.length} questions`)
console.log(`  ${perSection}`)
for (const g of result.gate) console.log('  gate:', g)
