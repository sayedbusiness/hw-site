import { useState } from 'react'
import { FINAL_PRICE_USD, ITEM_PRICE_USD, bundlePrice } from '../config'
import { COURSES, BUNDLES, CATALOG_SOURCE, departments, courseBundles } from '../curriculum/catalog'
import type { Viewer } from '../access'
export function CourseLibrary({
  viewer,
  query: sharedQuery,
  onQuery,
}: {
  viewer: Viewer
  /** When given, the search box is shared with the homepage class finder. */
  query?: string
  onQuery?: (q: string) => void
}) {
  const [ownQuery, setOwnQuery] = useState('')
  const query = sharedQuery ?? ownQuery
  const setQuery = onQuery ?? setOwnQuery
  const [department, setDepartment] = useState(''),
    [selected, setSelected] = useState(''),
    [topic, setTopic] = useState(''),
    [readyOnly, setReadyOnly] = useState(BUNDLES.length > 0)
  const normalized = query
    .toLowerCase()
    .replace(/math\s*1\b/g, 'mathematics i')
    .replace(/math\s*2\b/g, 'mathematics ii')
    .replace(/math\s*3\b/g, 'mathematics iii')
  // Classes with published topics first (most topics first), then the core academic departments, then A–Z.
  const CORE = ['Mathematics', 'Science', 'English', 'History/Social Science', 'World Language']
  const rank = (d: string) => (CORE.includes(d) ? CORE.indexOf(d) : CORE.length)
  const courses = COURSES.filter(
    (c) =>
      (!readyOnly || courseBundles(c.id).length > 0 || !!normalized) &&
      (!department || c.department === department) &&
      (!normalized ||
        `${c.name} ${c.id}`.toLowerCase().includes(normalized) ||
        courseBundles(c.id).some((b) => `${b.title} ${b.objectives.join(' ')}`.toLowerCase().includes(normalized))),
  ).sort(
    (a, b) =>
      courseBundles(b.id).length - courseBundles(a.id).length ||
      rank(a.department) - rank(b.department) ||
      a.name.localeCompare(b.name),
  )
  const course = COURSES.find((c) => c.id === selected)
  const departmentCourses = new Set(COURSES.filter((c) => !department || c.department === department).map((c) => c.id))
  const bundles = (
    course ? courseBundles(course.id) : BUNDLES.filter((b) => b.courseIds.some((id) => departmentCourses.has(id)))
  ).filter((b) =>
    `${b.title} ${b.description} ${b.sections.map((s) => s.title).join(' ')}`
      .toLowerCase()
      .includes(topic.toLowerCase()),
  )
  return (
    <div className="course-library">
      <style>{`
.course-library{margin-top:25px}.course-filters{display:grid;grid-template-columns:2fr 1fr;gap:16px;margin:24px 0}.course-library input,.course-library select{width:100%;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:13px;margin-top:8px}.course-library label{font-size:14px;font-weight:500}.course-browser{display:grid;grid-template-columns:310px minmax(0,1fr);gap:24px}.course-list{max-height:650px;overflow:auto;display:grid;align-content:start;gap:8px;padding-right:8px}.course-list button{font:inherit;line-height:1.5;text-align:left;display:grid;gap:6px;padding:16px;background:var(--surface);border:1px solid var(--line);border-radius:12px;color:var(--ink);cursor:pointer}.course-list button[aria-pressed=true]{border:2px solid var(--grn);background:var(--grnbg)}.course-list small{color:var(--mut);font-size:12px}.course-detail{min-width:0}.course-detail h3{font-size:26px;line-height:1.3}.course-detail>p{color:var(--mut);margin:12px 0 20px}.course-detail>.qf-row{margin:18px 0}.bundle-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:20px}.bundle-card{padding:22px;display:flex;flex-direction:column;gap:12px;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:16px;background:var(--surface);transition:border-color .15s,transform .15s}.bundle-card:hover{border-color:var(--grn);transform:translateY(-2px)}.bundle-card h4{font-size:18px;line-height:1.4}.bundle-card p{font-size:14px;color:var(--mut);line-height:1.7}.bundle-card ul{padding-left:18px;font-size:13px;line-height:1.8;color:var(--mut)}.bundle-card footer{margin-top:auto;padding-top:14px;border-top:1px dashed var(--line);display:flex;justify-content:space-between;gap:8px;font-size:12px}.course-source{font-size:12px;color:var(--mut);line-height:1.8;margin-top:22px}.course-source a{color:var(--grn)}.course-count{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 16px;align-items:center;margin-bottom:12px;color:var(--mut);font-size:13px}.course-library .course-ready{display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer}.course-library .course-ready input{width:18px;height:18px;margin:0;accent-color:var(--grn)}.bundle-unit{font-size:12px!important;text-transform:uppercase;letter-spacing:.04em}@media(max-width:900px){.course-browser{grid-template-columns:1fr}.course-list{max-height:280px;grid-template-columns:repeat(2,minmax(0,1fr))}.course-filters{grid-template-columns:1fr}}@media(max-width:600px){.bundle-grid,.course-list{grid-template-columns:1fr}}
`}</style>
      <div className="course-filters">
        <label>
          Find your class or skill
          <input
            type="search"
            placeholder="Try Math 1, Biology, AP English, or a course code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Subject area
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value)
              setSelected('')
            }}
          >
            <option value="">All subject areas</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="course-count">
        <p role="status">
          {courses.length} of {COURSES.length} catalog classes · Franklin High School · 2026–27
        </p>
        {BUNDLES.length > 0 && (
          <label className="course-ready">
            <input type="checkbox" checked={readyOnly} onChange={(e) => setReadyOnly(e.target.checked)} />
            Only classes with published topics
          </label>
        )}
      </div>
      <div className="course-browser">
        <nav className="course-list" aria-label="Franklin classes">
          <button aria-pressed={!selected} onClick={() => setSelected('')}>
            Browse all published topics<small>{BUNDLES.length} guide + test bundles</small>
          </button>
          {courses.map((c) => (
            <button
              key={c.id}
              aria-pressed={selected === c.id}
              onClick={() => {
                setSelected(c.id)
                setTopic('')
              }}
            >
              <strong>{c.name}</strong>
              <small>
                {c.department} · Grades {c.grades} ·{' '}
                {courseBundles(c.id).length
                  ? `${courseBundles(c.id).length} topic${courseBundles(c.id).length === 1 ? '' : 's'}`
                  : 'topics in progress'}
              </small>
            </button>
          ))}
        </nav>
        <div className="course-detail">
          <p className="qf-eyebrow">{course ? course.department : 'Every class'}</p>
          <h3>{course?.name ?? 'All published topics'}</h3>
          <p>Each topic is a study guide with worked examples and a matching practice test, ${ITEM_PRICE_USD} once. A semester final, every topic of the semester in one guide and one long test, is ${FINAL_PRICE_USD}.</p>
          {course && (
            <div className="qf-row">
              <a className="qf-btn qf-btn-sm qf-btn-ghost" href={`/courses/${course.id}`}>
                Open class & cumulative practice →
              </a>
              <a className="qf-back" href={`${CATALOG_SOURCE}#page=${course.page}`} target="_blank" rel="noreferrer">
                Catalog entry ↗
              </a>
            </div>
          )}
          <label>
            Filter topics
            <input
              type="search"
              placeholder="Search the topics and skills below"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </label>
          <div className="bundle-grid">
            {bundles.map((b) => (
              <a href={`/library/${b.slug}`} className="bundle-card" key={b.slug}>
                <div className="qf-row">
                  <span className="qf-badge qf-badge-guide">Guide + test</span>
                  <span className="qf-badge qf-badge-free">
                    {viewer.staff || viewer.unlocked.includes(b.slug) ? 'Unlocked' : `$${bundlePrice(b.format)} · one time`}
                  </span>
                </div>
                <p className="bundle-unit">
                  {b.subject} · {b.unit}
                </p>
                <h4>{b.title}</h4>
                <p>{b.description}</p>
                <ul>
                  {b.sections.map((s) => (
                    <li key={s.id}>{s.title}</li>
                  ))}
                </ul>
                <footer>
                  <span>
                    {b.questionCount} questions · ~{b.readingMinutes} min read
                  </span>
                  <strong>View →</strong>
                </footer>
              </a>
            ))}
          </div>
          {!bundles.length && (
            <p className="qf-notice" role="status">
              No published topics match this selection yet. This class is in the coverage plan; no unfinished guide is
              for sale.
            </p>
          )}
        </div>
      </div>
      <p className="course-source">
        Class names and course codes come from{' '}
        <a href={CATALOG_SOURCE} target="_blank" rel="noreferrer">
          Franklin’s 2026–27 catalog
        </a>
        . Published topic counts describe available coverage, not full-course completion. Independent study resource;
        not affiliated with or endorsed by Franklin High School or EGUSD.
      </p>
    </div>
  )
}
