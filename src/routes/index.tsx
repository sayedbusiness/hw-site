import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'

import type { Viewer } from '../access'
import type { Item } from '../library'
import { LIBRARY, SUBJECTS } from '../library'
import { getViewer } from '../server/fns'
import { COMMUNITY_URL, MEMBERSHIP_MONTHLY_USD, MEMBERSHIP_ONE_TIME_USD, SITE_URL } from '../config'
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

const STATS = [
  { value: 144, label: 'free Biology questions' },
  { value: LIBRARY.length, label: 'study guides and tests' },
  { value: SUBJECTS.length, label: 'subjects' },
]

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

/** Adds `is-in` to every `[data-reveal]` element under `root` as it scrolls into view. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)') ?? [])
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [root])
}

function tilt(e: ReactPointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`)
  el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`)
}

function untilt(e: ReactPointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--rx')
  e.currentTarget.style.removeProperty('--ry')
}

function ShuffleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h3.5c2 0 3.2 1 4.3 2.8l.4.7M4 17h3.5c2 0 3.2-1 4.3-2.8l1.4-2.4C14.3 10 15.5 9 17.5 9H20M20 9l-2.5-2.5M20 9l-2.5 2.5M15 15.6c.7.9 1.5 1.4 2.5 1.4H20m0 0l-2.5-2.5M20 17l-2.5 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function RetryIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 10l4 4M14 10l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5v-15zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5v-15z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

const BENEFITS = [
  { icon: <CheckIcon />, title: 'Instant feedback', text: 'See right or wrong the moment you answer, with a clear explanation of why.' },
  { icon: <ShuffleIcon />, title: 'Shuffled retakes', text: 'Questions and choices reshuffle every attempt, so you learn the idea, not the order.' },
  { icon: <RetryIcon />, title: 'Retry only your misses', text: 'One tap rebuilds the test from the questions you got wrong.' },
  { icon: <BookIcon />, title: 'Built from real study guides', text: 'Every question maps back to a topic in our study guides.' },
]

const STEPS = [
  { title: 'Pick a subject', text: 'Open a practice test or study guide from the library. Biology is free to try.' },
  { title: 'Unlock what you need', text: 'Join Quiz Forge for an included code good for two items, or buy any item for $5.' },
  { title: 'Answer and retry your misses', text: 'Get instant feedback on every answer, then rebuild the test from what you missed.' },
]

const HEADLINE = ['Study', 'smarter', 'with', 'tests', 'that']
const HEADLINE_HL = ['explain', 'every', 'answer']

function Headline() {
  return (
    <h1 className="qf-headline">
      {HEADLINE.map((w, i) => (
        <Fragment key={w}>
          <span className="qf-word" style={delay(80 + i * 70)}>
            {w}
          </span>{' '}
        </Fragment>
      ))}
      <span className="qf-hl qf-hl-in" style={delay(80 + HEADLINE.length * 70)}>
        {HEADLINE_HL.map((w, i) => (
          <Fragment key={w}>
            {i > 0 && ' '}
            <span className="qf-word" style={delay(80 + (HEADLINE.length + i) * 70)}>
              {w}
            </span>
          </Fragment>
        ))}
      </span>
    </h1>
  )
}

function StatStrip() {
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState(() => STATS.map((s) => s.value))

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    let raf = 0
    setValues(STATS.map(() => 0))
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const duration = 1300
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 3)
          setValues(STATS.map((s) => Math.round(s.value * eased)))
          if (t < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="qf-wrap" aria-label="Library at a glance">
      <div ref={ref} className="qf-stats" data-reveal>
        {STATS.map((s, i) => (
          <div key={s.label} className="qf-stat">
            <span className="qf-stat-num" aria-hidden="true">
              {values[i]}
            </span>
            <span className="qf-sr">{s.value}</span>
            <span className="qf-stat-label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function HeroDecor() {
  return (
    <div className="qf-decor" aria-hidden="true">
      <span className="qf-ring" style={{ top: '14%', left: '4%', width: 70, height: 70, animationDuration: '11s' }} />
      <span className="qf-ring qf-ring-fill" style={{ top: '70%', left: '44%', width: 22, height: 22, animationDuration: '8s', animationDelay: '-3s' }} />
      <span className="qf-ring qf-hide-sm" style={{ top: '8%', left: '58%', width: 34, height: 34, animationDuration: '9s', animationDelay: '-5s' }} />
      <span className="qf-ring qf-ring-fill qf-hide-sm" style={{ top: '82%', left: '92%', width: 16, height: 16, animationDuration: '7s', animationDelay: '-2s' }} />
      <span className="qf-chip" style={{ top: '76%', left: '6%', animationDuration: '10s', animationDelay: '-1s' }}>A</span>
      <span className="qf-chip qf-chip-bad qf-hide-sm" style={{ top: '6%', left: '40%', animationDuration: '12s', animationDelay: '-6s' }}>B</span>
      <span className="qf-chip qf-chip-ok" style={{ top: '4%', left: '88%', animationDuration: '9s', animationDelay: '-4s' }}>C</span>
      <span className="qf-chip qf-hide-sm" style={{ top: '88%', left: '64%', animationDuration: '11s', animationDelay: '-7s' }}>D</span>
    </div>
  )
}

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
              <strong>{item.title}</strong> is part of Quiz Forge&rsquo;s paid library. Redeem your free community code or buy it for $5,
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

function lockedCta(viewer: Viewer): string {
  if (!viewer.user) return 'Sign in to unlock'
  if (!viewer.member) return '$5 or join for a free code'
  if (!viewer.code || viewer.code.usesLeft > 0) return 'Use your code or $5'
  return 'Buy for $5'
}

function LibraryCard({
  item,
  viewer,
  justUnlocked,
  onLocked,
}: {
  item: Item
  viewer: Viewer
  justUnlocked: boolean
  onLocked: (item: Item) => void
}) {
  const owned = !item.unlocked && viewer.unlocked.includes(item.slug)

  const top = (
    <div className="qf-card-top">
      <span className={`qf-badge ${item.kind === 'Practice test' ? 'qf-badge-test' : 'qf-badge-guide'}`}>{item.kind}</span>
      {item.unlocked ? (
        <span className="qf-badge qf-badge-free">Free · Open</span>
      ) : owned ? (
        <span className="qf-badge qf-badge-free">
          <UnlockedIcon size={14} /> Unlocked · Open
        </span>
      ) : (
        <span className="qf-badge qf-badge-locked">
          <LockIcon size={14} /> Locked
        </span>
      )}
    </div>
  )
  const text = (
    <>
      <h4 className="qf-card-title">{item.title}</h4>
      <p className="qf-card-desc">{item.description}</p>
    </>
  )

  if (item.unlocked || owned) {
    return (
      <a
        className={`qf-card qf-card-open${owned ? ' qf-card-unlocked' : ''}${justUnlocked ? ' qf-just-unlocked' : ''}`}
        href={item.href}
        onPointerMove={tilt}
        onPointerLeave={untilt}
      >
        {justUnlocked && (
          <span className="qf-burst" aria-hidden="true">
            <LockIcon size={22} />
          </span>
        )}
        {top}
        {text}
        <div className="qf-card-foot">
          <span>{item.count}</span>
          <span className="qf-card-cta">{item.unlocked ? 'Start now →' : 'Open →'}</span>
        </div>
      </a>
    )
  }

  const cta = lockedCta(viewer)
  return (
    <button
      type="button"
      className="qf-card qf-card-locked"
      onClick={() => onLocked(item)}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      aria-haspopup="dialog"
      aria-label={`${item.title}, locked. ${item.count}. ${cta}.`}
    >
      <span className="qf-card-lock" aria-hidden="true">
        <LockIcon size={20} />
      </span>
      {top}
      {text}
      <div className="qf-card-foot">
        <span>{item.count}</span>
        <span className="qf-card-cta">{cta}</span>
      </div>
    </button>
  )
}

function Home() {
  const initial = Route.useLoaderData()
  const [viewer, setViewer] = useState<Viewer>(initial)
  const [dialogItem, setDialogItem] = useState<Item | null>(null)
  const pendingUnlock = useRef<string | null>(null)
  const [justUnlocked, setJustUnlocked] = useState<string | null>(null)
  const [codesSignal, setCodesSignal] = useState(0)
  const [authError, setAuthError] = useState(false)
  const { theme, toggle } = useTheme()
  const rootRef = useRef<HTMLDivElement>(null)
  useReveal(rootRef)
  const year = new Date().getFullYear()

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
      setJustUnlocked(slug)
      setTimeout(() => setJustUnlocked(null), 1400)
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

        <div className="qf-hero-shell">
          <HeroDecor />
          <section className="qf-wrap qf-hero">
            <div className="qf-hero-copy">
              <p className="qf-eyebrow qf-up" style={delay(0)}>
                Study guides + practice tests
              </p>
              <Headline />
              <p className="qf-lead qf-up" style={delay(620)}>
                Quiz Forge pairs clear study guides with practice tests that give instant feedback, so every miss turns into
                something you actually understand.
              </p>
              <div className="qf-hero-ctas qf-up" style={delay(740)}>
                <a href="#library" className="qf-btn qf-btn-primary qf-btn-lift">
                  Browse the library <ArrowIcon />
                </a>
                <a href="/biology" className="qf-btn qf-btn-ghost qf-btn-lift">
                  Try a free practice test <ArrowIcon />
                </a>
              </div>
            </div>

            <div className="qf-hero-card-wrap qf-up" style={delay(420)}>
              <div className="qf-panel qf-hero-card" aria-hidden="true">
                <div className="qf-mini-head">
                  <span className="qf-badge qf-badge-test">Biology · Q 12 of 144</span>
                  <span className="qf-mini-score">11 / 11</span>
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
        </div>

        <section className="qf-wrap qf-benefits" aria-label="Why Quiz Forge">
          {BENEFITS.map((b, i) => (
            <div key={b.title} className="qf-benefit" data-reveal style={delay(i * 80)}>
              <span className="qf-benefit-icon">{b.icon}</span>
              <div>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            </div>
          ))}
        </section>

        <StatStrip />

        <CodesPanel viewer={viewer} onViewer={setViewer} openSignal={codesSignal} />

        <section id="library" className="qf-wrap qf-section" aria-labelledby="library-title">
          <div className="qf-section-head" data-reveal>
            <p className="qf-eyebrow">The library</p>
            <h2 id="library-title">Study guides and practice tests by subject</h2>
            <p className="qf-sub">
              Biology&rsquo;s practice test is free. Unlock anything else with your free community code, or for $5 each.
            </p>
          </div>

          {SUBJECTS.map((subject) => (
            <div key={subject} className="qf-subject">
              <h3 className="qf-subject-title" data-reveal>
                {subject}
              </h3>
              <div className="qf-grid">
                {LIBRARY.filter((i) => i.subject === subject).map((item, i) => (
                  <div key={item.slug} className="qf-cell" data-reveal style={delay(60 + i * 90)}>
                    <LibraryCard item={item} viewer={viewer} justUnlocked={justUnlocked === item.slug} onLocked={setDialogItem} />
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div id="unlock" className="qf-panel qf-unlock" data-reveal>
            <span className="qf-unlock-icon">
              <LockIcon size={24} />
            </span>
            <div>
              <h3>Unlock the library</h3>
              <p>
                Join Quiz Forge for one included code that unlocks any two items, or buy any study guide or practice test
                for $5, one time.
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
          <div className="qf-section-head" data-reveal>
            <p className="qf-eyebrow">How it works</p>
            <h2 id="how-title">Three steps from &ldquo;huh?&rdquo; to &ldquo;got it&rdquo;</h2>
          </div>
          <ol className="qf-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="qf-panel qf-step" data-reveal style={delay(i * 110)}>
                <span className="qf-step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="qf-wrap qf-section">
          <div className="qf-cta-band" data-reveal>
            <div>
              <h2>Start with 144 free Biology questions</h2>
              <p>No sign-up needed. See how instant feedback changes the way you study.</p>
            </div>
            <div className="qf-hero-ctas">
              <a href="/biology" className="qf-btn qf-btn-light qf-btn-lift">
                Try the free practice test <ArrowIcon />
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
