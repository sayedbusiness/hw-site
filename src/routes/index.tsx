import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'

import type { Viewer } from '../access'
import type { Item } from '../library'
import { BUNDLES, COURSES } from '../curriculum/catalog'
import { CourseLibrary } from '../components/course-library'
import { getViewer } from '../server/fns'
import { COMMUNITY_URL, FINAL_PRICE_USD, ITEM_PRICE_USD, MEMBERSHIP_MONTHLY_USD, MEMBERSHIP_ONE_TIME_USD, SITE_URL } from '../config'
import { SITE_CSS } from '../components/site-css'
import { SiteHeader } from '../components/site-header'
import { CodesPanel, UnlockActions } from '../components/unlock'
import { ArrowIcon, CheckIcon, KeyIcon, LockIcon, Logo, UnlockedIcon, useTheme } from '../components/ui'

export const Route = createFileRoute('/')({
  staticData: page('pg_9850f599ee9b'),
  head: () => ({
    meta: [
      { title: 'Quiz Forge: Study guides and practice tests' },
      {
        name: 'description',
        content:
          'Study smarter with Quiz Forge study guides and practice tests. Instant feedback, an explanation for every answer, shuffled retakes and retry-your-misses mode.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_URL}/` },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;800&display=swap',
      },
    ],
  }),
  loader: () => getViewer(),
  component: Home,
})

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties


const STEPS = [
  { title: 'Find your class and topic', text: 'Search the Franklin catalog by class name or course code, then open the unit your test covers.' },
  { title: 'Read the guide', text: 'Each section explains one idea, works an example step by step, and flags the mistakes teachers see most.' },
  { title: 'Take the practice test', text: 'Questions mix recall, application and multi-step reasoning. Every answer comes with the why.' },
  { title: 'Retry only your misses', text: 'Rebuild the test from what you got wrong, reshuffled, until it sticks.' },
]

function LockedDialog({
  item,
  viewer,
  onViewer,
  onUnlocked,
  theme,
  onClose,
}: {
  item: Item
  viewer: Viewer
  onViewer: (v: Viewer) => void
  onUnlocked: (slug: string) => void
  theme: 'light' | 'dark'
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const owned = viewer.unlocked.includes(item.slug)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const input = dialogRef.current?.querySelector<HTMLInputElement>('.qf-input')
    ;(input ?? closeRef.current)?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), iframe'),
        )
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus()
    }
  }, [onClose])

  return (
    <div className="qf-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className="qf-dialog qf-dialog-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qf-dialog-title"
        aria-describedby="qf-dialog-desc"
      >
        <button ref={closeRef} type="button" className="qf-dialog-x" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className="qf-dialog-icon">{owned ? <UnlockedIcon size={26} /> : <LockIcon size={26} />}</div>
        <h2 id="qf-dialog-title">{owned ? item.title : 'This one is locked'}</h2>
        <p id="qf-dialog-desc">
          {owned ? (
            'It’s unlocked on your account.'
          ) : (
            <>
              <strong>{item.title}</strong> is part of Quiz Forge&rsquo;s paid library. Redeem your free community code or buy it for ${item.price},
              one time.
            </>
          )}
        </p>
        <UnlockActions
          item={item}
          viewer={viewer}
          onViewer={onViewer}
          onUnlocked={onUnlocked}
          theme={theme}
          returnTo="/#library"
        />
        <div className="qf-dialog-actions">
          <button type="button" className="qf-btn qf-btn-ghost" onClick={onClose}>
            {owned ? 'Close' : 'Maybe later'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Home() {
  const initial = Route.useLoaderData()
  const [viewer, setViewer] = useState<Viewer>(initial)
  const [dialogItem, setDialogItem] = useState<Item | null>(null)
  const pendingUnlock = useRef<string | null>(null)
  
  const [codesSignal, setCodesSignal] = useState(0)
  const [authError, setAuthError] = useState(false)
  const { theme, toggle } = useTheme()
  const rootRef = useRef<HTMLDivElement>(null)
  const year = new Date().getFullYear()
  const [query, setQuery] = useState('')
  // Each bundle's first course is its primary class; the chips list those, not every partial or support course.
  // The semester final is the product most freshmen come for, so the hero names it once it is published.
  const final = BUNDLES.find((b) => b.slug === 'bio-final-semester-1')
  const ready = COURSES.map((c) => ({ ...c, n: BUNDLES.filter((b) => b.courseIds[0] === c.id).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
    .slice(0, 6)
    .map((c) => ({ ...c, topics: `${c.n} topic${c.n === 1 ? '' : 's'}` }))

  useEffect(() => setViewer(initial), [initial])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('error') === 'auth_failed') {
      setAuthError(true)
      params.delete('error')
      const qs = params.toString()
      window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`)
    }
  }, [])

  const closeDialog = useCallback(() => {
    setDialogItem(null)
    const slug = pendingUnlock.current
    pendingUnlock.current = null
    if (slug) {
      window.location.href = `/library/${slug}`
    }
  }, [])
  const markUnlocked = useCallback((slug: string) => {
    pendingUnlock.current = slug
  }, [])

  return (
    <div className="qf" ref={rootRef}>
      <style>{SITE_CSS}</style>
      <a className="qf-skip" href="#main">
        Skip to content
      </a>

      <SiteHeader
        viewer={viewer}
        theme={theme}
        onToggleTheme={toggle}
        returnTo="/"
        onCodes={() => setCodesSignal((n) => n + 1)}
        home
      />

      <main id="main">
        {authError && (
          <div className="qf-wrap" style={{ paddingTop: 16 }}>
            <p className="qf-alert" role="alert">
              Sign-in didn’t finish. Please try “Sign in with Whop” again.
            </p>
          </div>
        )}

        <section className="qf-wrap qf-hero" aria-labelledby="hero-title">
          <div className="qf-hero-copy">
            <p className="qf-kicker qf-up" style={delay(0)}>
              For Franklin High School students, grades 9–12
            </p>
            <h1 id="hero-title" className="qf-headline qf-up" style={delay(60)}>
              What’s your next test in?
            </h1>
            <form
              className="qf-finder qf-up"
              style={delay(160)}
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                document.getElementById('library')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
              }}
            >
              <label htmlFor="class-finder" className="qf-sr">
                Find your class
              </label>
              <input
                id="class-finder"
                type="search"
                autoComplete="off"
                placeholder="Biology, Math 1, AP Chem, or a course code"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="qf-btn qf-btn-primary">
                Find topics
              </button>
            </form>
            {final && (
              <a className="qf-feature qf-up" style={delay(220)} href={`/library/${final.slug}`}>
                <span className="qf-feature-tag">Biology final coming up?</span>
                <strong>Semester 1 Final review</strong>
                <span>
                  A {final.questionCount}-question practice final and one study guide for Essentials, Ecology, Energy and
                  Homeostasis. Questions reshuffle every attempt.
                </span>
                <span className="qf-feature-cta">
                  Start studying <ArrowIcon />
                </span>
              </a>
            )}
            {ready.length > 0 && (
              <div className="qf-ready qf-up" style={delay(240)}>
                <span>Ready now:</span>
                <ul>
                  {ready.map((c) => (
                    <li key={c.id}>
                      <a href={`/courses/${c.id}`}>
                        {c.name} <small>{c.topics}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="qf-lead qf-up" style={delay(300)}>
              Each topic is a full study guide with worked examples plus a matching practice test, ${ITEM_PRICE_USD} once. A semester final, every topic of a semester in one guide and one long test, is ${FINAL_PRICE_USD}.
              Not sure yet? <a href="/biology">Take the free Biology test</a>.
            </p>
          </div>

          <div className="qf-hero-card-wrap qf-up" style={delay(200)}>
            <div className="qf-panel qf-hero-card" aria-hidden="true">
              <div className="qf-mini-head">
                <span className="qf-badge qf-badge-test">Biology · question 12 of 144</span>
                <span className="qf-mini-score">11 right so far</span>
              </div>
              <p className="qf-mini-q">Which macromolecule stores genetic information?</p>
              <ul className="qf-mini-opts">
                <li>A. Carbohydrates</li>
                <li>B. Lipids</li>
                <li className="qf-mini-right">
                  C. Nucleic acids <CheckIcon />
                </li>
                <li>D. Proteins</li>
              </ul>
              <p className="qf-mini-exp">
                <strong>Why:</strong> DNA and RNA are <span className="qf-hl">nucleic acids</span>, built from nucleotides
                whose base sequence encodes genes.
              </p>
            </div>
          </div>
        </section>

        <CodesPanel viewer={viewer} onViewer={setViewer} openSignal={codesSignal} />

        <section id="library" className="qf-wrap qf-section" aria-labelledby="library-title">
          <div className="qf-section-head">
            <h2 id="library-title">The library</h2>
            <p className="qf-sub">
              Every class in Franklin’s 2026–27 catalog. Classes with finished topics come first; the rest are being written,
              and nothing unfinished is for sale.
            </p>
          </div>

          <CourseLibrary viewer={viewer} query={query} onQuery={setQuery} />

          <div id="unlock" className="qf-panel qf-unlock">
            <span className="qf-unlock-icon">
              <LockIcon size={24} />
            </span>
            <div>
              <h3>Unlock the library</h3>
              <p>
                Join Quiz Forge and get a code that unlocks any one topic, study guide and practice test. After that, each topic
                is ${ITEM_PRICE_USD} and each semester final ${FINAL_PRICE_USD}, one time.
              </p>
              <p className="qf-unlock-price">
                <strong>${MEMBERSHIP_ONE_TIME_USD} one time</strong> or <strong>${MEMBERSHIP_MONTHLY_USD} a month</strong>, paid on Whop.
              </p>
            </div>
            <div className="qf-unlock-btns">
              <a className="qf-btn qf-btn-primary" href={COMMUNITY_URL} target="_blank" rel="noreferrer">
                Join Quiz Forge <ArrowIcon />
              </a>
              <button type="button" className="qf-btn qf-btn-ghost" onClick={() => setCodesSignal((n) => n + 1)}>
                <KeyIcon size={18} /> My free codes
              </button>
            </div>
          </div>
        </section>

        <section id="how" className="qf-wrap qf-section" aria-labelledby="how-title">
          <div className="qf-section-head">
            <h2 id="how-title">How a topic works</h2>
          </div>
          <ol className="qf-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="qf-panel qf-step">
                <span className="qf-step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="qf-wrap qf-section">
          <div className="qf-cta-band">
            <div>
              <h2>Try it free first</h2>
              <p>144 Biology questions with an explanation for every answer. No sign-up needed.</p>
            </div>
            <div className="qf-hero-ctas">
              <a href="/biology" className="qf-btn qf-btn-light qf-btn-lift">
                Take the free Biology test
              </a>
              <a href="#library" className="qf-btn qf-btn-outline-light qf-btn-lift">
                Browse the library
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="qf-footer">
        <div className="qf-wrap qf-footer-row">
          <span className="qf-logo qf-logo-sm">
            <Logo small />
          </span>
          <span>&copy; {year} Quiz Forge. Study guides and practice tests.</span>
        </div>
      </footer>

      {dialogItem && (
        <LockedDialog
          item={dialogItem}
          viewer={viewer}
          onViewer={setViewer}
          onUnlocked={markUnlocked}
          theme={theme}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}
