/**
 * The practice test, built to work and look like the free Biology practice test (/biology): it opens on
 * question 1, you pick, submit and see right away whether you got it and why. A side column keeps the score,
 * a map of this attempt, and one-tap restarts (whole test, a quick set, only my misses, one topic or unit).
 * Every attempt shuffles the questions and the answer order. Progress is kept on this device.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lesson, Question } from '../curriculum/types'
import { isCorrect, shuffle } from '../curriculum/assessment'
import { Html, TableView } from './blocks'
import { MathGraph } from './math-graph'

type Item = Question & { topic: string; unit: string }
type Mode = 'full' | 'quick' | 'miss' | 'topic'
type Past = { d: string; c: number; n: number; m: Mode; t?: string }
type State = {
  v: 2
  mode: Mode
  topic?: string
  order: string[]
  perm: Record<string, number[]>
  pos: number
  pick: Record<string, string>
  shown: string[]
  done: Record<string, boolean>
  missed: string[]
  hist: Past[]
  finished: boolean
  logged?: boolean
}

const L = 'ABCDEFGH'
const QUICK = 30

/** "Ecology: carbon cycles" -> ["Ecology", "Carbon cycles"]; a title with no unit prefix keeps its own text. */
export function splitTitle(title: string): [string, string] {
  const i = title.indexOf(': ')
  if (i <= 0 || i > 30) return ['', title]
  const rest = title.slice(i + 2)
  return [title.slice(0, i), rest.charAt(0).toUpperCase() + rest.slice(1)]
}

function buildBank(lessons: Lesson[]): Item[] {
  return lessons.flatMap((l) =>
    l.questions.map((q) => {
      const title = l.sections.find((s) => s.id === q.section)?.title ?? q.section
      const [unit, rest] = splitTitle(title)
      return {
        ...q,
        id: `${l.slug}:${q.id}`,
        section: `${l.slug}:${q.section}`,
        unit: unit || (lessons.length > 1 ? l.title : ''),
        topic: unit ? rest : title,
      }
    }),
  )
}

function fresh(bank: Item[], prev: State | null, mode: Mode, ids: string[], topic?: string): State {
  const byId = new Map(bank.map((q) => [q.id, q]))
  const order = shuffle(ids)
  const perm: Record<string, number[]> = {}
  for (const id of order) {
    const q = byId.get(id)
    if (q?.type === 'choice' && q.choices) perm[id] = shuffle(q.choices.map((_, i) => i))
  }
  return {
    v: 2,
    mode,
    topic,
    order,
    perm,
    pos: 0,
    pick: {},
    shown: [],
    done: {},
    missed: prev?.missed ?? [],
    hist: prev?.hist ?? [],
    finished: false,
  }
}

function load(key: string, bank: Item[]): State | null {
  try {
    const s = JSON.parse(localStorage.getItem(key) || 'null') as State | null
    const byId = new Map(bank.map((q) => [q.id, q]))
    if (!s || s.v !== 2 || !Array.isArray(s.order) || !s.order.length) return null
    if (s.order.some((id) => !byId.has(id)) || new Set(s.order).size !== s.order.length) return null
    for (const id of s.order) {
      const q = byId.get(id)!
      if (q.type !== 'choice') continue
      const p = s.perm?.[id]
      if (!Array.isArray(p) || p.length !== q.choices!.length || [...p].sort().some((v, i) => v !== i)) return null
    }
    if (!Number.isInteger(s.pos) || s.pos < 0 || s.pos >= s.order.length) return null
    if (typeof s.pick !== 'object' || typeof s.done !== 'object' || !Array.isArray(s.shown)) return null
    s.missed = Array.isArray(s.missed) ? s.missed.filter((id) => byId.has(id)) : []
    s.hist = Array.isArray(s.hist) ? s.hist.slice(-20) : []
    return s
  } catch {
    return null
  }
}

export function PracticeStudio({
  lessons,
  storageKey,
  notes = [],
}: {
  lessons: Lesson[]
  storageKey: string
  /** "Remember for the test" lines shown beside the test, from a single bundle's summary. */
  notes?: string[]
}) {
  const bank = useMemo(() => buildBank(lessons), [lessons])
  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank])
  const allIds = useMemo(() => bank.map((q) => q.id), [bank])
  const key = `${storageKey}:pt2`
  const [S, setS] = useState<State | null>(null)
  const [choice, setChoice] = useState('')
  const [armed, setArmed] = useState<string | null>(null)
  const [focus, setFocus] = useState<'submit' | 'next' | null>(null)
  const stage = useRef<HTMLElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  // Topics for "Practice this topic": units first (when the bundle has them), then each section.
  const groups = useMemo(() => {
    const out: { unit: string; sections: { id: string; label: string; n: number }[] }[] = []
    for (const q of bank) {
      let g = out.find((x) => x.unit === q.unit)
      if (!g) out.push((g = { unit: q.unit, sections: [] }))
      const s = g.sections.find((x) => x.id === q.section)
      if (s) s.n++
      else g.sections.push({ id: q.section, label: q.topic, n: 1 })
    }
    return out
  }, [bank])
  const hasUnits = groups.length > 1 && groups.every((g) => g.unit)

  useEffect(() => {
    const saved = load(key, bank)
    setS(saved ?? fresh(bank, null, 'full', allIds))
    setChoice(hasUnits ? `u:${groups[0].unit}` : `s:${groups[0]?.sections[0]?.id ?? ''}`)
  }, [key, bank, allIds, groups, hasUnits])

  useEffect(() => {
    if (!S) return
    try {
      localStorage.setItem(key, JSON.stringify(S))
    } catch {}
  }, [S, key])

  useEffect(() => {
    if (focus === 'submit') submitRef.current?.focus()
    if (focus === 'next') nextRef.current?.focus()
    if (focus) setFocus(null)
  }, [focus])

  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(null), 3000)
    return () => clearTimeout(t)
  }, [armed])

  const qid = S && !S.finished ? S.order[S.pos] : undefined
  const q = qid ? byId.get(qid) : undefined
  const submitted = !!qid && !!S && qid in S.done

  function choose(k: number) {
    if (!S || !qid || submitted || q?.type !== 'choice') return
    setS({ ...S, pick: { ...S.pick, [qid]: String(k) } })
    setFocus('submit')
  }
  function mark(ok: boolean) {
    if (!S || !qid) return
    const m = new Set(S.missed)
    if (ok) m.delete(qid)
    else m.add(qid)
    setS({ ...S, done: { ...S.done, [qid]: ok }, missed: [...m] })
    setFocus('next')
  }
  function submit() {
    if (!S || !q || !qid || submitted) return
    const pick = S.pick[qid]
    if (pick === undefined || pick.trim() === '') return
    if (q.type === 'written') {
      setS({ ...S, shown: [...new Set([...S.shown, qid])] })
      return
    }
    const response = q.type === 'choice' ? q.choices![S.perm[qid][Number(pick)]] : pick
    mark(isCorrect(q, response))
  }
  function next() {
    if (!S) return
    const tot = S.order.length
    if (Object.keys(S.done).length >= tot) {
      const c = Object.values(S.done).filter(Boolean).length
      const d = new Date()
      const hist = S.logged
        ? S.hist
        : [
            ...S.hist,
            {
              d:
                d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) +
                ' ' +
                d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
              c,
              n: tot,
              m: S.mode,
              t: S.topic,
            },
          ].slice(-20)
      setS({ ...S, finished: true, logged: true, hist })
    } else {
      let p = S.pos
      for (let i = 1; i <= tot; i++) {
        const t = (S.pos + i) % tot
        if (!(S.order[t] in S.done)) {
          p = t
          break
        }
      }
      setS({ ...S, pos: p })
    }
    const top = stage.current?.getBoundingClientRect().top ?? 0
    if (top < 0) stage.current?.scrollIntoView({ block: 'start' })
  }
  function start(mode: Mode) {
    if (!S) return
    let ids = allIds
    let topic: string | undefined
    if (mode === 'miss' && S.missed.length) ids = [...S.missed]
    else if (mode === 'quick') ids = shuffle(allIds).slice(0, QUICK)
    else if (mode === 'topic') {
      const [kind, val] = [choice.slice(0, 1), choice.slice(2)]
      ids = bank.filter((x) => (kind === 'u' ? x.unit === val : x.section === val)).map((x) => x.id)
      topic =
        kind === 'u' ? `all of ${val}` : groups.flatMap((g) => g.sections).find((s) => s.id === val)?.label ?? ''
    } else mode = 'full'
    if (!ids.length) {
      ids = allIds
      mode = 'full'
    }
    setS(fresh(bank, S, mode, ids, topic))
    setArmed(null)
    stage.current?.scrollIntoView({ block: 'start' })
  }
  function startArmed(mode: Mode) {
    if (!S) return
    const busy = Object.keys(S.done).length > 0 && !S.finished
    if (busy && armed !== mode) {
      setArmed(mode)
      return
    }
    start(mode)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null
      if (el?.closest('input,textarea,select,.pt-map,.pt-links')) return
      if (e.metaKey || e.ctrlKey || e.altKey || !S || S.finished || !q) return
      const k = 'abcdefgh'.indexOf(e.key.toLowerCase())
      const n = '12345678'.indexOf(e.key)
      const count = q.choices?.length ?? 0
      if (q.type === 'choice' && ((k >= 0 && k < count) || (n >= 0 && n < count))) {
        choose(k >= 0 ? k : n)
        e.preventDefault()
      } else if (e.key === 'Enter' && !el?.closest('button,a')) {
        if (submitted) next()
        else submit()
        e.preventDefault()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!bank.length) return <p>No questions are available yet.</p>
  if (!S) return <div className="pt" aria-busy="true" />

  const c = Object.values(S.done).filter(Boolean).length
  const w = Object.values(S.done).length - c
  const n = S.order.length
  const fullLabel = `New full test (${bank.length} questions)`
  const modeName =
    S.mode === 'miss'
      ? 'Missed questions only'
      : S.mode === 'topic'
        ? `Topic: ${S.topic}`
        : S.mode === 'quick'
          ? `Quick quiz: ${n} random`
          : `Full test: all ${n}, shuffled`
  const label = (mode: Mode, text: string) => (armed === mode ? 'Tap again to start over' : text)

  return (
    <div className="pt">
      <section className="pt-panel pt-stage" ref={stage} aria-live="polite">
        {S.finished ? (
          <Results S={S} byId={byId} start={start} onReview={(p) => setS({ ...S, finished: false, pos: p })} />
        ) : q && qid ? (
          <>
            <div className="pt-top">
              <span className="pt-qn">
                Question {S.pos + 1} of {n}
              </span>
              <span className="pt-tag">{q.topic}</span>
              <span className="pt-mode">{modeName}</span>
            </div>
            <div className="pt-bar">
              <i style={{ width: `${(100 * Object.keys(S.done).length) / n}%` }} />
            </div>
            {q.stimulus && <Html as="div" className="learn-stimulus" html={q.stimulus} />}
            {q.table && <TableView table={q.table} />}
            {q.graph && <MathGraph key={q.id} graph={q.graph} />}
            <Html as="h3" className="pt-q" html={q.prompt} />
            {q.type === 'choice' ? (
              <div className="pt-opts" role="radiogroup" aria-label="Answer choices">
                {S.perm[qid].map((ci, k) => {
                  const text = q.choices![ci]
                  const right = isCorrect(q, text)
                  const picked = S.pick[qid] === String(k)
                  const cls = submitted ? (right ? 'ok' : picked ? 'bad' : '') : ''
                  return (
                    <button
                      key={ci}
                      type="button"
                      className={`pt-opt ${cls}`}
                      role="radio"
                      aria-checked={picked}
                      disabled={submitted}
                      onClick={() => choose(k)}
                    >
                      <span className="pt-l">{L[k]}</span>
                      <Html html={text} />
                      <span className="pt-mk">{submitted ? (right ? 'Correct answer' : picked ? 'Your answer' : '') : ''}</span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="pt-entry">
                {q.type === 'numeric' ? (
                  <label>
                    Your answer{q.units ? ` (${q.units})` : ''}
                    <input
                      inputMode="decimal"
                      autoComplete="off"
                      value={S.pick[qid] ?? ''}
                      disabled={submitted}
                      onChange={(e) => setS({ ...S, pick: { ...S.pick, [qid]: e.target.value } })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          submitted ? next() : submit()
                        }
                      }}
                    />
                  </label>
                ) : (
                  <label>
                    Your answer
                    <textarea
                      rows={4}
                      value={S.pick[qid] ?? ''}
                      disabled={S.shown.includes(qid)}
                      onChange={(e) => setS({ ...S, pick: { ...S.pick, [qid]: e.target.value } })}
                    />
                  </label>
                )}
              </div>
            )}
            <Feedback q={q} S={S} qid={qid} />
            <div className="pt-act">
              {submitted ? (
                <button ref={nextRef} type="button" className="pt-btn go" onClick={next}>
                  {Object.keys(S.done).length >= n ? 'See my results' : 'Next question'}
                </button>
              ) : q.type === 'written' && S.shown.includes(qid) ? (
                <>
                  <button type="button" className="pt-btn go" onClick={() => mark(true)}>
                    I got it
                  </button>
                  <button type="button" className="pt-btn" onClick={() => mark(false)}>
                    I missed it
                  </button>
                </>
              ) : (
                <button
                  ref={submitRef}
                  type="button"
                  className="pt-btn go"
                  disabled={!S.pick[qid]?.trim()}
                  onClick={submit}
                >
                  {q.type === 'written' ? 'Show the model answer' : 'Submit answer'}
                </button>
              )}
              {S.pos > 0 && (
                <button type="button" className="pt-btn" onClick={() => setS({ ...S, pos: S.pos - 1 })}>
                  Back
                </button>
              )}
              <span className="pt-keys">
                {q.type === 'choice' ? `Keys: A–${L[(q.choices?.length ?? 4) - 1]} to pick, Enter to submit` : 'Enter to submit'}
              </span>
            </div>
          </>
        ) : null}
      </section>

      <aside className="pt-side">
        <div className="pt-panel">
          <div className="pt-score">
            <div className="c">
              <b>{c}</b>
              <span>right</span>
            </div>
            <div className="w">
              <b>{w}</b>
              <span>wrong</span>
            </div>
            <div>
              <b>{c + w ? `${Math.round((100 * c) / (c + w))}%` : '–'}</b>
              <span>score</span>
            </div>
          </div>
        </div>
        <div className="pt-panel">
          <h2>This attempt</h2>
          <div className="pt-map">
            {S.order.map((id, p) => {
              const d = S.done[id]
              const cls = d === true ? 'ok' : d === false ? 'bad' : ''
              return (
                <button
                  key={id}
                  type="button"
                  className={`${cls}${p === S.pos && !S.finished ? ' cur' : ''}`}
                  aria-label={`Question ${p + 1}${d === true ? ', right' : d === false ? ', wrong' : ''}`}
                  onClick={() => {
                    setS({ ...S, finished: false, pos: p })
                    stage.current?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {p + 1}
                </button>
              )
            })}
          </div>
          <div className="pt-legend">
            <span>
              <i className="ok" />
              Right
            </span>
            <span>
              <i className="bad" />
              Wrong
            </span>
            <span>
              <i />
              Not yet
            </span>
          </div>
        </div>
        <div className="pt-panel pt-links">
          <button type="button" className="pt-btn" onClick={() => startArmed('full')}>
            {label('full', fullLabel)}
          </button>
          {bank.length >= 2 * QUICK && (
            <button type="button" className="pt-btn" onClick={() => startArmed('quick')}>
              {label('quick', `Quick quiz (${QUICK} random)`)}
            </button>
          )}
          <button type="button" className="pt-btn" disabled={!S.missed.length} onClick={() => startArmed('miss')}>
            {label('miss', S.missed.length ? `Retry only my misses (${S.missed.length})` : 'Retry only my misses')}
          </button>
          <div className="pt-tsel">
            <select aria-label="Topic" value={choice} onChange={(e) => setChoice(e.target.value)}>
              {hasUnits
                ? groups.map((g) => (
                    <optgroup key={g.unit} label={g.unit}>
                      <option value={`u:${g.unit}`}>
                        All of {g.unit} ({g.sections.reduce((a, s) => a + s.n, 0)})
                      </option>
                      {g.sections.map((s) => (
                        <option key={s.id} value={`s:${s.id}`}>
                          {s.label} ({s.n})
                        </option>
                      ))}
                    </optgroup>
                  ))
                : groups
                    .flatMap((g) => g.sections)
                    .map((s) => (
                      <option key={s.id} value={`s:${s.id}`}>
                        {s.label} ({s.n})
                      </option>
                    ))}
            </select>
            <button type="button" className="pt-btn" onClick={() => startArmed('topic')}>
              {label('topic', 'Practice this topic')}
            </button>
          </div>
        </div>
        {notes.length > 0 && (
          <div className="pt-panel pt-notes">
            <h2>Remember for the test</h2>
            <ul>
              {notes.map((t, i) => (
                <Html as="li" key={i} html={t} />
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  )
}

function Feedback({ q, S, qid }: { q: Item; S: State; qid: string }) {
  const done = qid in S.done
  if (q.type === 'written') {
    if (!S.shown.includes(qid)) return null
    return (
      <div className={`pt-fb ${done ? (S.done[qid] ? 'ok' : 'bad') : ''}`}>
        <b>{done ? (S.done[qid] ? 'Marked right' : 'Marked to review') : 'Model answer'}</b>
        <Html as="div" html={q.answer} />
        {!!q.rubric?.length && (
          <ul>
            {q.rubric.map((r, i) => (
              <Html as="li" key={i} html={r} />
            ))}
          </ul>
        )}
        <Html as="div" className="pt-why" html={q.explanation} />
        {!done && <p className="pt-hint">Compare it with yours, then mark yourself.</p>}
      </div>
    )
  }
  if (!done) return null
  const ok = S.done[qid]
  const pick = S.pick[qid]
  if (q.type === 'numeric') {
    const ans = `${q.answer}${q.units ? ' ' + q.units : ''}`
    return (
      <div className={`pt-fb ${ok ? 'ok' : 'bad'}`}>
        <b>{ok ? 'Correct' : 'Not quite'}</b>
        <p>
          {ok ? (
            <>The answer is {ans}. </>
          ) : (
            <>
              You entered {pick}. The answer is <mark>{ans}</mark>.{' '}
            </>
          )}
        </p>
        <Html as="div" className="pt-why" html={q.explanation} />
      </div>
    )
  }
  const perm = S.perm[qid]
  const k = Number(pick)
  const ck = perm.findIndex((ci) => isCorrect(q, q.choices![ci]))
  return (
    <div className={`pt-fb ${ok ? 'ok' : 'bad'}`}>
      <b>{ok ? 'Correct' : 'Not quite'}</b>
      {!ok && (
        <p>
          You picked {L[k]}) <Html html={q.choices![perm[k]]} />. The answer is{' '}
          <mark>
            {L[ck]}) <Html html={q.choices![perm[ck]]} />
          </mark>
          .
        </p>
      )}
      <Html as="div" className="pt-why" html={q.explanation} />
    </div>
  )
}

function Results({
  S,
  byId,
  start,
  onReview,
}: {
  S: State
  byId: Map<string, Item>
  start: (m: Mode) => void
  onReview: (pos: number) => void
}) {
  const c = Object.values(S.done).filter(Boolean).length
  const n = S.order.length
  const by = new Map<string, { c: number; n: number }>()
  for (const id of S.order) {
    const t = byId.get(id)!.topic
    const v = by.get(t) ?? { c: 0, n: 0 }
    v.n++
    if (S.done[id]) v.c++
    by.set(t, v)
  }
  const rows = [...by].sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n)
  const weakest = rows.length > 1 && rows[0][1].c < rows[0][1].n ? rows[0][0] : null
  const firstMiss = S.order.findIndex((id) => S.done[id] === false)
  const hist = S.hist.slice(-6).reverse()
  return (
    <div className="pt-res">
      <div>
        <div className="pt-big">
          {c}/{n}
        </div>
        <p className="pt-sum">
          {Math.round((100 * c) / n)}% right
          {S.mode === 'miss' ? ' on your missed questions' : S.mode === 'topic' ? ` on ${S.topic}` : ''}.{' '}
          {weakest ? `Your weakest topic is ${weakest}.` : c === n ? 'Every question right. Nice work.' : ''}
        </p>
      </div>
      {rows.length > 1 && (
        <div>
          <h2>By topic</h2>
          {rows.map(([t, v]) => (
            <div className="pt-trow" key={t}>
              <span>{t}</span>
              <span className="pt-tb">
                <i style={{ width: `${(100 * v.c) / v.n}%` }} />
              </span>
              <span>
                {v.c}/{v.n}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="pt-act">
        {S.missed.length > 0 ? (
          <button type="button" className="pt-btn go" onClick={() => start('miss')}>
            Retry my {S.missed.length} misses
          </button>
        ) : null}
        <button type="button" className={`pt-btn${S.missed.length ? '' : ' go'}`} onClick={() => start('full')}>
          New full test
        </button>
        {firstMiss >= 0 && (
          <button type="button" className="pt-btn" onClick={() => onReview(firstMiss)}>
            Review my answers
          </button>
        )}
      </div>
      {hist.length > 0 && (
        <div>
          <h2>Past attempts</h2>
          <ul className="pt-hist">
            {hist.map((x, i) => (
              <li key={i}>
                {x.d}: {x.c}/{x.n} ({Math.round((100 * x.c) / x.n)}%)
                {x.m === 'miss' ? ', misses only' : x.m === 'topic' ? `, ${x.t ?? 'one topic'}` : x.m === 'quick' ? ', quick quiz' : ''}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export const PRACTICE_CSS = `
.pt>*{min-width:0}
.pt{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:start;font-size:16.5px;line-height:1.55}
.pt-panel{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:clamp(16px,2.6vw,26px);box-shadow:0 10px 30px -22px rgba(20,60,40,.4)}
.pt-stage{scroll-margin-top:84px}
.pt-top{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-bottom:12px}
.pt-qn{font-weight:800;font-size:18px}
.pt-tag{font-size:13px;padding:3px 10px;border-radius:999px;border:1px solid var(--line);color:var(--mut);background:var(--card)}
.pt-mode{margin-left:auto;font-size:13px;color:var(--mut)}
.pt-bar{height:6px;border-radius:9px;background:var(--card);border:1px solid var(--line);overflow:hidden;margin-bottom:18px}
.pt-bar i{display:block;height:100%;background:var(--grn);transition:width .3s}
.pt .pt-q{font-size:clamp(19px,2.2vw,22px);font-weight:500;line-height:1.35;margin:0 0 18px;letter-spacing:0}
.pt-opts{display:grid;gap:10px;margin:0 0 16px}
.pt-opt{display:grid;grid-template-columns:2.2em minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;font-size:16.5px;color:var(--ink);background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;min-height:54px;cursor:pointer}
.pt-opt:hover:not(:disabled){border-color:var(--grn)}
.pt-l{width:2em;height:2em;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--line);font-weight:600;font-size:14px;background:var(--bg)}
.pt-opt[aria-checked=true]{border-color:var(--grn);background:var(--grnbg)}
.pt-opt[aria-checked=true] .pt-l{background:var(--grn);color:var(--bg);border-color:var(--grn)}
.pt-opt:disabled{cursor:default}
.pt-opt.ok{border-color:var(--grn);background:var(--grnbg)}
.pt-opt.ok .pt-l{background:var(--grn);color:var(--bg);border-color:var(--grn)}
.pt-opt.bad{border-color:var(--red);background:var(--redbg)}
.pt-opt.bad .pt-l{background:var(--red);color:var(--bg);border-color:var(--red)}
.pt-mk{font-size:13px;font-weight:600;white-space:nowrap}
.pt-opt.ok .pt-mk{color:var(--grn)}.pt-opt.bad .pt-mk{color:var(--red)}
.pt-entry{margin:0 0 16px}
.pt-entry label{display:grid;gap:6px;font-size:15px;color:var(--mut);font-weight:500}
.pt-entry input,.pt-entry textarea{font:inherit;font-size:17px;color:var(--ink);background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;max-width:100%}
.pt-entry input{max-width:16em}
.pt-entry input:focus,.pt-entry textarea:focus{outline:3px solid var(--grn);outline-offset:1px;border-color:var(--grn)}
.pt-fb{border-radius:12px;padding:14px 16px;margin:0 0 16px;border:1px solid var(--line);background:var(--card)}
.pt-fb.ok{background:var(--grnbg);border-color:color-mix(in srgb,var(--grn) 45%,transparent)}
.pt-fb.bad{background:var(--redbg);border-color:color-mix(in srgb,var(--red) 45%,transparent)}
.pt-fb b{display:block;font-size:17px;margin-bottom:4px}
.pt-fb.ok b{color:var(--grn)}.pt-fb.bad b{color:var(--red)}
.pt-fb p{margin:0 0 6px}.pt-fb p:last-child,.pt-why>:last-child{margin-bottom:0}
.pt-why p{margin:0 0 6px}
.pt-fb mark{background:var(--hl);color:inherit;padding:0 4px;border-radius:4px}
.pt-fb ul{margin:8px 0;padding-left:1.2em}
.pt-hint{font-size:14px;color:var(--mut);margin-top:8px!important}
.pt-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.pt-btn{min-height:46px;padding:0 20px;border-radius:11px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;font:inherit;font-size:16px;font-weight:500}
.pt-btn:hover:not(:disabled){border-color:var(--grn)}
.pt-btn.go{background:var(--grn);border-color:var(--grn);color:var(--bg)}
.pt-btn:disabled{opacity:.45;cursor:default}
.pt-keys{margin-left:auto;font-size:13px;color:var(--mut)}
.pt button:focus-visible,.pt select:focus-visible{outline:3px solid var(--grn);outline-offset:2px}
.pt-side{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.pt-score{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center}
.pt-score div{background:var(--card);border-radius:10px;padding:8px 4px}
.pt-score b{display:block;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums}
.pt-score span{font-size:13px;color:var(--mut)}
.pt-score .c b{color:var(--grn)}.pt-score .w b{color:var(--red)}
.pt h2{font-size:17px;margin:0 0 10px;font-weight:600;letter-spacing:0}
.pt-map{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
.pt-map button{aspect-ratio:1;border-radius:5px;border:1px solid var(--line);background:var(--bg);font:inherit;font-size:11px;color:var(--mut);padding:0;cursor:pointer;font-variant-numeric:tabular-nums}
.pt-map .ok{background:var(--grn);border-color:var(--grn);color:var(--bg)}
.pt-map .bad{background:var(--red);border-color:var(--red);color:var(--bg)}
.pt-map .cur{outline:2px solid var(--ink);outline-offset:1px}
.pt-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--mut);margin-top:10px}
.pt-legend i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:1px solid var(--line)}
.pt-legend i.ok{background:var(--grn);border-color:var(--grn)}.pt-legend i.bad{background:var(--red);border-color:var(--red)}
.pt-links{display:flex;flex-wrap:wrap;gap:8px}
.pt-links .pt-btn{min-height:40px;font-size:14px;padding:0 14px}
.pt-tsel{display:flex;flex-wrap:wrap;gap:8px;width:100%}
.pt-tsel select{flex:1 1 12em;width:100%;min-width:0;max-width:100%;min-height:40px;font:inherit;font-size:15px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);padding:0 10px}
.pt-notes ul{margin:0;padding-left:1.1em;display:grid;gap:8px;font-size:14.5px;line-height:1.5}
.pt-res{display:grid;gap:18px}
.pt-big{font-size:clamp(48px,8vw,72px);font-weight:800;line-height:1;color:var(--grn);font-variant-numeric:tabular-nums}
.pt-sum{margin:6px 0 0;font-size:18px}
.pt-trow{display:grid;grid-template-columns:minmax(0,13em) minmax(0,1fr) max-content;gap:10px;align-items:center;font-size:15px;padding:4px 0}
.pt-tb{height:12px;border-radius:6px;background:var(--redbg);overflow:hidden}
.pt-tb i{display:block;height:100%;background:var(--grn)}
.pt-trow span:last-child{font-variant-numeric:tabular-nums;color:var(--mut)}
.pt-hist{font-size:14px;color:var(--mut);margin:0;padding-left:1.2em}
@media(max-width:860px){.pt{grid-template-columns:minmax(0,1fr)}.pt-keys{display:none}}
@media(max-width:520px){.pt-opt{padding:10px 12px;font-size:16px;grid-template-columns:2em minmax(0,1fr)}.pt-mk{grid-column:2}.pt-mk:empty{display:none}.pt-trow{grid-template-columns:minmax(0,8em) minmax(0,1fr) max-content}}
@media(prefers-reduced-motion:reduce){.pt-bar i{transition:none}}
`
