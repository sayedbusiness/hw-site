import { useState } from 'react'
import type { Lesson } from '../curriculum/types'
import { BlockView, Html } from './blocks'
import { LEARNING_CSS } from './learning-css'
import { PRACTICE_CSS, PracticeStudio, splitTitle } from './practice-test'

export { PracticeStudio }

/** A bundle's study guide and practice test, in the same notebook style as the free Biology practice test. */
export function LearningStudio({
  lessons,
  storageKey,
  practiceOnly = false,
}: {
  lessons: Lesson[]
  storageKey: string
  practiceOnly?: boolean
}) {
  const [tab, setTab] = useState<'guide' | 'practice'>(practiceOnly ? 'practice' : 'guide')
  const [lessonId, setLessonId] = useState(lessons[0]?.slug ?? '')
  const lesson = lessons.find((l) => l.slug === lessonId) ?? lessons[0]
  if (!lesson) return <p>No unlocked topics are available for this test yet.</p>
  const total = lessons.reduce((n, l) => n + l.questions.length, 0)

  function open(next: 'guide' | 'practice') {
    setTab(next)
    document.querySelector('.learn')?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="learn">
      <style>{LEARNING_CSS + PRACTICE_CSS}</style>
      {!practiceOnly && (
        <nav className="learn-tabs" aria-label="Study guide or practice test">
          <button aria-pressed={tab === 'guide'} onClick={() => open('guide')}>
            Study guide
          </button>
          <button aria-pressed={tab === 'practice'} onClick={() => open('practice')}>
            Practice test <span>{total} questions</span>
          </button>
        </nav>
      )}
      {tab === 'guide' && !practiceOnly ? (
        <Guide
          lesson={lesson}
          lessons={lessons}
          onLesson={setLessonId}
          onPractice={() => open('practice')}
          total={lesson.questions.length}
        />
      ) : (
        <PracticeStudio
          key={storageKey}
          lessons={lessons}
          storageKey={storageKey}
          notes={lessons.length === 1 ? lesson.summary : []}
        />
      )}
    </div>
  )
}

function Guide({
  lesson,
  lessons,
  onLesson,
  onPractice,
  total,
}: {
  lesson: Lesson
  lessons: Lesson[]
  onLesson: (slug: string) => void
  onPractice: () => void
  total: number
}) {
  // Sections titled "Unit: topic" are grouped under their unit in the contents.
  const parts = lesson.sections.map((s, i) => {
    const [unit, title] = splitTitle(s.title)
    return { s, i, unit, title }
  })
  const units: { unit: string; items: typeof parts }[] = []
  for (const p of parts) {
    const last = units[units.length - 1]
    if (last && last.unit === p.unit) last.items.push(p)
    else units.push({ unit: p.unit, items: [p] })
  }

  return (
    <div className="sg">
      <nav className="pt-panel sg-toc" aria-label="Contents">
        {lessons.length > 1 && (
          <label className="sg-pick">
            Topic
            <select value={lesson.slug} onChange={(e) => onLesson(e.target.value)}>
              {lessons.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <h2>Contents</h2>
        {units.map((u, n) => (
          <div key={n}>
            {u.unit && <p className="sg-unit">{u.unit}</p>}
            <ol start={u.items[0].i + 1}>
              {u.items.map((p) => (
                <li key={p.s.id}>
                  <a href={`#section-${p.s.id}`}>{p.title}</a>
                </li>
              ))}
            </ol>
          </div>
        ))}
        {lesson.summary.length > 0 && (
          <a className="sg-review-link" href="#sg-review">
            Remember for the test
          </a>
        )}
        <button type="button" className="pt-btn go sg-go" onClick={onPractice}>
          Start the practice test ({total})
        </button>
        <button type="button" className="sg-print" onClick={() => window.print()}>
          Print the study guide
        </button>
      </nav>

      <article className="sg-body">
        <header className="pt-panel sg-intro">
          <h2>{lesson.title}</h2>
          <p className="sg-lede">{lesson.description}</p>
          {lesson.objectives.length > 0 && (
            <>
              <h3>By the end you can</h3>
              <ul>
                {lesson.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </>
          )}
          {lesson.prerequisites.length > 0 && (
            <p className="sg-fine">Helps to know first: {lesson.prerequisites.join(', ')}</p>
          )}
        </header>

        {parts.map(({ s, i, unit, title }) => (
          <section className="pt-panel sg-section learn-section" key={s.id} id={`section-${s.id}`}>
            <p className="sg-kicker">
              {i + 1}
              {unit ? ` · ${unit}` : ''}
            </p>
            <h2>{title}</h2>
            {s.blocks.map((b, n) => (
              <BlockView key={`${lesson.slug}-${s.id}-${n}`} block={b} />
            ))}
            {s.pitfalls.length > 0 && (
              <div className="sg-pitfalls">
                <h3>Watch out for</h3>
                <ul>
                  {s.pitfalls.map((p, n) => (
                    <Html as="li" key={n} html={p} />
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}

        {(lesson.summary.length > 0 || lesson.keyTerms.length > 0) && (
          <section className="pt-panel sg-section sg-review" id="sg-review">
            {lesson.summary.length > 0 && (
              <>
                <h2>Remember for the test</h2>
                <ul className="sg-remember">
                  {lesson.summary.map((p, n) => (
                    <Html as="li" key={n} html={p} />
                  ))}
                </ul>
              </>
            )}
            {lesson.keyTerms.length > 0 && (
              <>
                <h3>Key terms</h3>
                <dl className="lx-terms">
                  {lesson.keyTerms.map((t, n) => (
                    <div key={n}>
                      <dt>
                        <Html html={t.term} />
                      </dt>
                      <dd>
                        <Html html={t.definition} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            <button type="button" className="pt-btn go" onClick={onPractice}>
              Start the practice test ({total} questions)
            </button>
          </section>
        )}

        {lesson.references.length > 0 && (
          <footer className="sg-refs">
            <h3>Sources</h3>
            <ul>
              {lesson.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
            <p>Independent study material. Follow your teacher’s syllabus for what your test covers.</p>
          </footer>
        )}
      </article>
    </div>
  )
}
