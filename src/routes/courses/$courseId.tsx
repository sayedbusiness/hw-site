import { createFileRoute, notFound } from '@tanstack/react-router'
import { bundlePrice } from '../../config'
import { page } from '@whop/cli/pages'
import { COURSES, courseBundles, CATALOG_SOURCE } from '../../curriculum/catalog'
import coverage from '../../curriculum/coverage.json'
import type { CoursePlan } from '../../curriculum/types'
import { getCoursePage } from '../../server/fns'
import { LearningStudio } from '../../components/learning'
import { Shell } from '../library/$slug'
import { useTheme } from '../../components/ui'
export const Route = createFileRoute('/courses/$courseId')({
  staticData: page('pg_Fk8sP2rL9mC4'),
  loader: ({ params }) => {
    if (!COURSES.some((c) => c.id === params.courseId)) throw notFound()
    return getCoursePage({ data: { id: params.courseId } })
  },
  head: ({ params }) => ({
    meta: [
      { title: `${COURSES.find((c) => c.id === params.courseId)?.name ?? 'Class'} | Quiz Forge` },
      { name: 'robots', content: 'noindex' },
    ],
    links: [
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;800&display=swap' },
    ],
  }),
  component: CoursePage,
})
const grades = (g: string) => g.replace(/\b0(\d)/g, '$1').replace('-', '–')
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const COURSE_CSS = `
.course-unit{margin-top:44px}.course-unit>h2{font-size:clamp(22px,2.6vw,28px);letter-spacing:-.01em;margin-bottom:16px}
.course-topics{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.course-topic{display:flex;flex-direction:column;gap:10px;padding:22px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);text-decoration:none;transition:border-color .15s}
.course-topic:hover,.course-topic:focus-visible{border-color:var(--grn)}
.course-topic h3{font-size:19px;line-height:1.35}.course-topic p{font-size:14px;color:var(--mut);line-height:1.65}
.course-topic ol{margin:4px 0 0;padding-left:20px;font-size:13px;color:var(--mut);line-height:1.8}
.course-topic footer{margin-top:auto;padding-top:14px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--mut)}
.course-pill{padding:3px 10px;border-radius:999px;border:1px solid var(--line-strong);color:var(--ink);font-weight:600}
.course-topic-soon{background:transparent;border-style:dashed}.course-topic-soon h3{color:var(--mut)}
.course-pill-open{background:var(--grnbg);border-color:var(--grn-line);color:var(--grn)}
`
function CoursePage() {
  const { courseId } = Route.useParams(),
    data = Route.useLoaderData(),
    themeState = useTheme()
  const course = COURSES.find((c) => c.id === courseId)!,
    bundles = courseBundles(courseId)
  const unlockedCount = bundles.filter((b) => data.viewer.unlocked.includes(b.slug)).length
  // With a topic plan, show the whole course in order: finished topics as cards, the rest as "in progress".
  const plan = (coverage as Record<string, CoursePlan>)[courseId]
  type Row = { title: string; bundle?: (typeof bundles)[number] }
  const units: [string, Row[]][] = plan
    ? plan.units.map((u) => [u.title, u.topics.map((t) => ({ title: t.title, bundle: bundles.find((b) => b.slug === t.slug) }))])
    : []
  const planned = new Set(plan?.units.flatMap((u) => u.topics.map((t) => t.slug)) ?? [])
  for (const b of bundles.filter((b) => !planned.has(b.slug))) {
    const group = units.find(([u]) => u === b.unit)
    if (group) group[1].push({ title: b.title, bundle: b })
    else units.push([b.unit, [{ title: b.title, bundle: b }]])
  }
  const plannedCount = plan?.units.reduce((n, u) => n + u.topics.length, 0) ?? 0
  return (
    <Shell viewer={data.viewer} themeState={themeState} returnTo={`/courses/${courseId}`}>
      <style>{COURSE_CSS}</style>
      <section className="qf-wrap qf-item">
        <a className="qf-back" href="/#library">
          ← All classes
        </a>
        <div className="qf-item-head">
          <p className="qf-kicker">
            {course.department} · Grades {grades(course.grades)} · Course {course.id}
          </p>
          <h1>{course.name}</h1>
          <p>
            {bundles.length
              ? `${bundles.length}${plannedCount ? ` of ${plannedCount}` : ''} topic${bundles.length === 1 && !plannedCount ? '' : 's'} ready${unlockedCount ? `, ${unlockedCount} unlocked` : ''}. Each topic is a study guide with worked examples and a matching practice test, $5 once.`
              : 'Topics for this class are being written. Nothing unfinished is for sale.'}
          </p>
          <a className="qf-back" href={`${CATALOG_SOURCE}#page=${course.page}`} target="_blank" rel="noreferrer">
            Franklin’s course description ↗
          </a>
        </div>
        {units.map(([unit, list]) => (
          <section key={unit} className="course-unit" aria-labelledby={`unit-${slugify(unit)}`}>
            <h2 id={`unit-${slugify(unit)}`}>{unit}</h2>
            <div className="course-topics">
              {list.map(({ title, bundle: b }) => {
                if (!b)
                  return (
                    <div key={title} className="course-topic course-topic-soon">
                      <h3>{title}</h3>
                      <p>Not ready yet. It goes on sale once it is written and checked.</p>
                    </div>
                  )
                const open = data.viewer.staff || data.viewer.unlocked.includes(b.slug)
                return (
                  <a key={b.slug} href={`/library/${b.slug}`} className="course-topic">
                    <h3>{b.title}</h3>
                    <p>{b.description}</p>
                    <ol>
                      {b.sections.map((s) => (
                        <li key={s.id}>{s.title}</li>
                      ))}
                    </ol>
                    <footer>
                      <span>
                        {b.questionCount} questions · about {b.readingMinutes} min
                      </span>
                      <span className={open ? 'course-pill course-pill-open' : 'course-pill'}>{open ? 'Unlocked' : `$${bundlePrice(b.format)}`}</span>
                    </footer>
                  </a>
                )
              })}
            </div>
          </section>
        ))}
        <section className="course-unit">
          <h2>Cumulative practice</h2>
          <p className="qf-sub">
            This test covers the unlocked topics listed below. It does not represent a complete course exam unless your
            chosen coverage matches your class syllabus.
          </p>
          {data.lessons.length ? (
            <LearningStudio
              lessons={data.lessons}
              storageKey={`${data.viewer.user?.id}:course-${courseId}`}
              practiceOnly
            />
          ) : (
            <p className="qf-panel qf-item-panel" style={{ marginTop: 24 }}>
              Unlock a topic bundle above to include it in cumulative practice. Already purchased? Sign in with the same
              Whop account.
            </p>
          )}
        </section>
      </section>
    </Shell>
  )
}
