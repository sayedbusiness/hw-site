import { useEffect, useRef, useState } from 'react'
import { createFileRoute, notFound, redirect, useRouter } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'

import type { Viewer } from '../../access'
import { ERROR_MESSAGES, SIGNED_OUT_VIEWER } from '../../access'
import { findItem, legacyCourse } from '../../library'
import { BUNDLES } from '../../curriculum/catalog'
import { LearningStudio } from '../../components/learning'
import { getItemPage } from '../../server/fns'
import { SITE_CSS } from '../../components/site-css'
import { SiteHeader } from '../../components/site-header'
import { UnlockActions, confirmWithRetry } from '../../components/unlock'
import { LockIcon, Logo, useTheme } from '../../components/ui'

export const Route = createFileRoute('/library/$slug')({
  staticData: page('pg_Lm4tW8qZr2Nc'),
  loader: async ({ params }) => {
    const item = findItem(params.slug)
    if (!item) throw notFound()
    const courseId = legacyCourse(item.slug)
    if (courseId) throw redirect({ href: `/courses/${courseId}` })
    if (item.unlocked && item.href !== `/library/${item.slug}`) throw redirect({ href: item.href })
    return getItemPage({ data: { slug: item.slug } })
  },
  head: ({ params }) => {
    const item = findItem(params.slug)
    const title = item ? `${item.title} | Quiz Forge` : 'Not found | Quiz Forge'
    return {
      meta: [
        { title },
        { name: 'robots', content: 'noindex, nofollow' },
        ...(item ? [{ name: 'description', content: item.description }] : []),
      ],
      links: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;800&display=swap',
        },
      ],
    }
  },
  notFoundComponent: NotFound,
  component: ItemPage,
})

export function Shell({
  viewer,
  themeState,
  returnTo = '/',
  children,
}: {
  viewer: Viewer
  themeState: ReturnType<typeof useTheme>
  returnTo?: string
  children: React.ReactNode
}) {
  const { theme, toggle } = themeState
  const year = new Date().getFullYear()
  return (
    <div className="qf">
      <style>{SITE_CSS}</style>
      <SiteHeader
        viewer={viewer}
        theme={theme}
        onToggleTheme={toggle}
        returnTo={returnTo}
        onCodes={() => {
          window.location.href = '/#codes'
        }}
      />
      <main id="main">{children}</main>
      <footer className="qf-footer">
        <div className="qf-wrap qf-footer-row">
          <span className="qf-logo qf-logo-sm">
            <Logo small />
          </span>
          <span>&copy; {year} Quiz Forge. Study guides and practice tests.</span>
        </div>
      </footer>
    </div>
  )
}

function NotFound() {
  const themeState = useTheme()
  return (
    <Shell viewer={SIGNED_OUT_VIEWER} themeState={themeState}>
      <section className="qf-wrap qf-item">
        <a className="qf-back" href="/#library">
          ← Back to the library
        </a>
        <div className="qf-item-head">
          <h1>We couldn’t find that item</h1>
          <p>It may have been renamed. Pick it again from the library.</p>
        </div>
      </section>
    </Shell>
  )
}

function ItemPage() {
  const data = Route.useLoaderData()
  const { slug } = Route.useParams()
  const item = findItem(slug)!
  const bundle = BUNDLES.find((b) => b.slug === item.slug)
  const router = useRouter()
  const themeState = useTheme()
  const { theme } = themeState
  const [viewer, setViewer] = useState<Viewer>(data.viewer)
  const [returnNote, setReturnNote] = useState<{ kind: 'ok' | 'error' | 'wait'; text: string } | null>(null)
  const handledReturn = useRef(false)

  useEffect(() => setViewer(data.viewer), [data.viewer])

  useEffect(() => {
    if (handledReturn.current) return
    handledReturn.current = true
    const params = new URLSearchParams(window.location.search)
    const status = params.get('status')
    const paymentId = params.get('payment') ?? undefined
    if (!params.has('purchase') && !params.has('joined') && !status) return
    window.history.replaceState(null, '', window.location.pathname)
    if (data.unlocked) return
    if (params.has('joined')) {
      setReturnNote(
        status && status !== 'succeeded'
          ? { kind: 'error', text: 'The membership payment didn’t go through, so nothing was charged. You can try again below.' }
          : { kind: 'ok', text: 'Welcome to Quiz Forge. Use your free code below to unlock this topic.' },
      )
      return
    }

    if (status && status !== 'succeeded') {
      setReturnNote({
        kind: 'error',
        text: 'The payment didn’t go through, so nothing was charged. You can try again below.',
      })
      return
    }
    setReturnNote({ kind: 'wait', text: 'Confirming your payment with Whop…' })
    void confirmWithRetry(item.slug, paymentId).then(async (result) => {
      setViewer(result.viewer)
      if (result.ok) {
        setReturnNote({ kind: 'ok', text: 'Payment confirmed. This item is yours for good.' })
        await router.invalidate()
      } else {
        setReturnNote({ kind: 'error', text: ERROR_MESSAGES[result.error] })
      }
    })
  }, [data.unlocked, item.slug, router])

  return (
    <Shell viewer={viewer} themeState={themeState} returnTo={`/library/${item.slug}`}>
      <section className="qf-wrap qf-item">
        <a className="qf-back" href="/#library">
          ← Back to the library
        </a>
        <div className="qf-item-head">
          <div className="qf-item-meta">
            <span className={`qf-badge ${item.kind === 'Practice test' ? 'qf-badge-test' : 'qf-badge-guide'}`}>
              {item.kind}
            </span>
            <span className="qf-badge qf-badge-locked">{item.subject}</span>
            <span className="qf-badge qf-badge-locked">{item.count}</span>
            {data.unlocked ? (
              <span className="qf-badge qf-badge-free">Unlocked</span>
            ) : (
              <span className="qf-badge qf-badge-locked">
                <LockIcon size={14} /> Locked
              </span>
            )}
          </div>
          <h1>{item.title}</h1>
          <p>{item.description}</p>
        </div>

        {returnNote && (
          <p
            className={returnNote.kind === 'error' ? 'qf-alert' : 'qf-fine qf-notice'}
            role={returnNote.kind === 'error' ? 'alert' : 'status'}
            style={{ marginTop: 20 }}
          >
            {returnNote.text}
          </p>
        )}

        {data.unlocked && data.content ? (
          <LearningStudio lessons={[data.content]} storageKey={`${viewer.user?.id}:${item.slug}`} />
        ) : (
          <div className="qf-item-body">
            <div className="qf-panel qf-item-panel">
              <h2>After this topic you can</h2>
              <ul className="qf-goals">
                {bundle?.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
              <h2 style={{ marginTop: 28 }}>The study guide</h2>
              <ol className="qf-outline">
                {bundle?.sections.map((s) => (
                  <li key={s.id}>{s.title}</li>
                ))}
              </ol>
              {bundle && (
                <>
                  <h2 style={{ marginTop: 28 }}>The practice test</h2>
                  <dl className="qf-mix">
                    <div>
                      <dt>{bundle.questionMix.foundation}</dt>
                      <dd>recall and vocabulary</dd>
                    </div>
                    <div>
                      <dt>{bundle.questionMix.application}</dt>
                      <dd>apply it to a new problem</dd>
                    </div>
                    <div>
                      <dt>{bundle.questionMix.reasoning}</dt>
                      <dd>multi-step reasoning</dd>
                    </div>
                  </dl>
                  <p className="qf-fine" style={{ marginTop: 16 }}>
                    Every answer is explained. About {bundle.readingMinutes} minutes of reading and worked examples. Practice
                    saves on this device, and you can retry only the questions you missed.
                  </p>
                </>
              )}
            </div>
            <div className="qf-panel qf-locked-panel qf-up">
              <div className="qf-dialog-icon">
                <LockIcon size={26} />
              </div>
              <h2>${item.price} for the guide and the test</h2>
              <p>
                One payment, no subscription. Quiz Forge members can use their free code
                instead.
              </p>
              <UnlockActions
                item={item}
                viewer={viewer}
                onViewer={setViewer}
                onUnlocked={() => void router.invalidate()}
                theme={theme}
                returnTo={`/library/${item.slug}`}
              />
            </div>
          </div>
        )}
      </section>
    </Shell>
  )
}
