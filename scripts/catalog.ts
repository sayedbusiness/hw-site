/**
 * Validates every lesson file and regenerates the public manifest and the coverage report.
 *
 *   bun scripts/catalog.ts                  validate all, write bundles.json + coverage reports
 *   bun scripts/catalog.ts --check <files>  validate only these files (authors); writes nothing
 *
 * Exit code 1 when any file has errors, or a lesson marked "published" fails the publish gate.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import courses from '../src/curriculum/courses.json'
import type { BundleMeta, CoursePlan, Lesson } from '../src/curriculum/types'
import { GATE, validateLesson } from './lesson-rules'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const LESSONS = join(ROOT, 'src/server/lessons')
const courseIds = new Set(courses.map((c) => c.id))

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : name.endsWith('.json') ? [p] : []
  })
}

const args = process.argv.slice(2)
const checkOnly = args[0] === '--check'
const files = checkOnly ? args.slice(1).map((f) => join(process.cwd(), f)) : walk(LESSONS)

let failed = false
const lessons: { lesson: Lesson; file: string; words: number; gate: string[] }[] = []
const slugs = new Map<string, string>()

for (const file of files) {
  const rel = relative(ROOT, file)
  let lesson: Lesson
  try {
    lesson = JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    console.error(`✗ ${rel}\n    invalid JSON: ${(e as Error).message}`)
    failed = true
    continue
  }
  const { errors, gate, words } = validateLesson(lesson, courseIds, file)
  if (slugs.has(lesson.slug)) errors.push(`slug "${lesson.slug}" also used by ${slugs.get(lesson.slug)}`)
  slugs.set(lesson.slug, rel)
  const blocking = errors.length > 0 || (lesson.status === 'published' && gate.length > 0)
  if (blocking) failed = true
  if (checkOnly || blocking) {
    const mark = blocking ? '✗' : gate.length ? '•' : '✓'
    console[blocking ? 'error' : 'log'](`${mark} ${rel} [${lesson.status}] ${words} words, ${lesson.questions?.length ?? 0} questions`)
    for (const e of errors) console.error(`    error: ${e}`)
    for (const g of gate) console[blocking ? 'error' : 'log'](`    gate: ${g}`)
  }
  lessons.push({ lesson, file: rel, words, gate })
}

if (checkOnly) {
  console.log(failed ? '\nFix the errors above.' : '\nNo errors. Lessons with no gate lines may be marked "published".')
  process.exit(failed ? 1 : 0)
}
if (failed) {
  console.error('\nCatalog not written: fix the errors above.')
  process.exit(1)
}

const published = lessons.filter((x) => x.lesson.status === 'published').sort((a, b) => a.lesson.slug.localeCompare(b.lesson.slug))
const manifest: BundleMeta[] = published.map(({ lesson: l, words }) => ({
  slug: l.slug,
  title: l.title,
  description: l.description,
  department: l.department,
  subject: l.subject,
  courseIds: l.courseIds,
  unit: l.unit,
  format: l.format === 'final' ? 'final' : 'topic',
  objectives: l.objectives,
  prerequisites: l.prerequisites,
  sections: l.sections.map((s) => ({ id: s.id, title: s.title })),
  questionCount: l.questions.length,
  questionMix: {
    foundation: l.questions.filter((q) => q.difficulty === 'foundation').length,
    application: l.questions.filter((q) => q.difficulty === 'application').length,
    reasoning: l.questions.filter((q) => q.difficulty === 'reasoning').length,
    written: l.questions.filter((q) => q.type === 'written').length,
  },
  // About 200 words a minute for reading, plus time to work the examples.
  readingMinutes: Math.max(5, Math.round(words / 200 + l.sections.length * 2)),
  words,
}))
writeFileSync(join(ROOT, 'src/curriculum/bundles.json'), JSON.stringify(manifest, null, 2) + '\n')

// Coverage: planned topics per course (coverage.json) against published and draft lessons.
let plans: Record<string, CoursePlan> = {}
try {
  plans = JSON.parse(readFileSync(join(ROOT, 'src/curriculum/coverage.json'), 'utf8'))
} catch {}
const bySlug = new Map(lessons.map((x) => [x.lesson.slug, x.lesson]))
const coverage = courses.map((c) => {
  const plan = plans[c.id]
  const topics = plan?.units.flatMap((u) => u.topics) ?? []
  const status = (slug?: string) => (slug ? (bySlug.get(slug)?.status ?? 'missing') : 'planned')
  const publishedHere = manifest.filter((b) => b.courseIds.includes(c.id)).map((b) => b.slug)
  const planned = topics.length
  const done = topics.filter((t) => status(t.slug) === 'published').length
  return {
    ...c,
    kind: plan?.kind ?? 'unplanned',
    plannedTopics: planned,
    publishedPlannedTopics: done,
    complete: planned > 0 && done === planned,
    published: publishedHere,
    drafts: lessons.filter((x) => x.lesson.status === 'draft' && x.lesson.courseIds.includes(c.id)).map((x) => x.lesson.slug),
    missing: topics.filter((t) => status(t.slug) !== 'published').map((t) => t.title),
  }
})
writeFileSync(join(ROOT, '../outputs/franklin-coverage.json'), JSON.stringify(coverage, null, 2) + '\n')

const depts = [...new Set(courses.map((c) => c.department))].sort()
const md = [
  '# Franklin coverage (generated by `bun scripts/catalog.ts`; do not edit)',
  '',
  `Published bundles: ${manifest.length} · questions: ${manifest.reduce((n, b) => n + b.questionCount, 0)} · drafts: ${lessons.length - manifest.length}`,
  `Publish gate: ≥ ${GATE.sections} sections, ≥ ${GATE.words} words, ≥ ${GATE.questions} questions (≥ ${GATE.perSection} per section), ≥ ${GATE.keyTerms} key terms.`,
  '',
  '| Department | Courses | With a topic plan | With ≥ 1 published topic | Complete (all planned topics published) |',
  '|---|---|---|---|---|',
  ...depts.map((d) => {
    const cs = coverage.filter((c) => c.department === d)
    return `| ${d} | ${cs.length} | ${cs.filter((c) => c.plannedTopics).length} | ${cs.filter((c) => c.published.length).length} | ${cs.filter((c) => c.complete).length} |`
  }),
  '',
  ...depts.flatMap((d) => [
    `## ${d}`,
    '',
    ...coverage
      .filter((c) => c.department === d)
      .map(
        (c) =>
          `- **${c.name}** (${c.id}, ${c.kind}): ${c.published.length} published` +
          (c.plannedTopics ? `, ${c.publishedPlannedTopics}/${c.plannedTopics} planned topics` : ', no topic plan yet') +
          (c.missing.length && c.missing.length <= 12 ? `. Missing: ${c.missing.join('; ')}` : c.missing.length ? `. Missing: ${c.missing.length} topics` : ''),
      ),
    '',
  ]),
].join('\n')
writeFileSync(join(ROOT, 'docs/coverage.md'), md + '\n')

console.log(
  JSON.stringify(
    {
      lessonFiles: lessons.length,
      published: manifest.length,
      drafts: lessons.length - manifest.length,
      publishedQuestions: manifest.reduce((n, b) => n + b.questionCount, 0),
      coursesWithPublishedTopics: coverage.filter((c) => c.published.length).length,
      coursesComplete: coverage.filter((c) => c.complete).length,
      catalogCourses: courses.length,
    },
    null,
    2,
  ),
)
