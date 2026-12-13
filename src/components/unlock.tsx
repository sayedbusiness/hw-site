import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import { COMMUNITY_PLAN_ONE_TIME, COMMUNITY_URL, MEMBERSHIP_ONE_TIME_USD, PLAN_IDS, PRICE_LINE } from '../config'
import type { Item } from '../library'
import { findItem } from '../library'
import type { AccessError, ActionResult, Viewer } from '../access'
import { ERROR_MESSAGES, loginHref } from '../access'
import { confirmPurchase, getViewer, openMyCode, redeemCode } from '../server/fns'
import type { Theme } from '../brand'
import { ArrowIcon, CheckIcon, KeyIcon } from './ui'

const CheckoutPanel = lazy(() => import('./checkout-panel'))

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** The membership can land a few seconds after the payment, so keep asking the server for a short while. */
export async function confirmWithRetry(slug: string, paymentId?: string): Promise<ActionResult> {
  let last: ActionResult | null = null
  for (let attempt = 0; attempt < 8; attempt++) {
    last = await confirmPurchase({ data: { slug, paymentId } })
    if (last.ok) return last
    if (last.error !== 'not_paid' && last.error !== 'unavailable') return last
    await sleep(2500)
  }
  return last!
}

type View = 'options' | 'checkout' | 'confirming' | 'join' | 'joining' | 'success'

export function UnlockActions({
  item,
  viewer,
  onViewer,
  onUnlocked,
  theme,
  returnTo,
  autoFocus = false,
}: {
  item: Item
  viewer: Viewer
  onViewer: (v: Viewer) => void
  onUnlocked: (slug: string) => void
  theme: Theme
  returnTo: string
  autoFocus?: boolean
}) {
  const [view, setView] = useState<View>(viewer.unlocked.includes(item.slug) ? 'success' : 'options')
  const [code, setCode] = useState(viewer.code && viewer.code.usesLeft > 0 ? viewer.code.code : '')
  const [busy, setBusy] = useState<null | 'redeem' | 'code' | 'check'>(null)
  const [error, setError] = useState<string | null>(null)
  const [successVia, setSuccessVia] = useState<'code' | 'purchase' | 'join' | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus && viewer.member && inputRef.current && !code) inputRef.current.focus()
  }, [autoFocus, viewer.member, code])

  function apply(result: ActionResult) {
    onViewer(result.viewer)
    if (!result.ok) setError(ERROR_MESSAGES[result.error as AccessError])
    return result.ok
  }

  async function onRedeem(e: FormEvent) {
    e.preventDefault()
    if (!code.trim()) {
      setError('Enter your code first. It looks like QF-XXXX-XXXX.')
      inputRef.current?.focus()
      return
    }
    setBusy('redeem')
    setError(null)
    try {
      const result = await redeemCode({ data: { slug: item.slug, code } })
      if (apply(result)) {
        setSuccessVia('code')
        setView('success')
        onUnlocked(item.slug)
      }
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    } finally {
      setBusy(null)
    }
  }

  async function onGetCode() {
    setBusy('code')
    setError(null)
    try {
      const result = await openMyCode()
      if (apply(result) && result.viewer.code) {
        setCode(result.viewer.code.usesLeft > 0 ? result.viewer.code.code : '')
      }
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    } finally {
      setBusy(null)
    }
  }

  async function onCheckAgain() {
    setBusy('check')
    setError(null)
    try {
      const fresh = await getViewer()
      onViewer(fresh)
      if (!fresh.member) setError('We don’t see a community membership on your Whop account yet. Join, then check again.')
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    } finally {
      setBusy(null)
    }
  }

  /**
   * After the $12 membership is paid here: wait for Whop to show the membership, issue the member's code, and
   * spend one use of it on this topic, since joining from this page is how the visitor asked to unlock it.
   */
  async function onJoined() {
    setView('joining')
    setError(null)
    try {
      let fresh: Viewer | null = null
      for (let attempt = 0; attempt < 10; attempt++) {
        fresh = await getViewer()
        if (fresh.member) break
        await sleep(2500)
      }
      if (fresh) onViewer(fresh)
      if (!fresh?.member) {
        setError('Your payment went through. Whop is still setting up your membership: wait a minute, then choose “Already a member? Check again”.')
        setView('options')
        return
      }
      const opened = await openMyCode()
      const mine = opened.ok ? opened.viewer.code : null
      if (!apply(opened) || !mine || mine.usesLeft < 1) {
        setView('options')
        return
      }
      setCode(mine.code)
      const result = await redeemCode({ data: { slug: item.slug, code: mine.code } })
      if (apply(result)) {
        setSuccessVia('join')
        setView('success')
        onUnlocked(item.slug)
        return
      }
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    }
    setView('options')
  }

  async function onPaid(paymentId: string) {
    setView('confirming')
    setError(null)
    try {
      const result = await confirmWithRetry(item.slug, paymentId)
      if (apply(result)) {
        setSuccessVia('purchase')
        setView('success')
        onUnlocked(item.slug)
        return
      }
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    }
    setView('options')
  }

  if (view === 'success') {
    return (
      <div className="qf-success" role="status">
        <span className="qf-success-icon">
          <CheckIcon size={30} />
        </span>
        <h3>Unlocked!</h3>
        <p>
          {successVia === 'join'
            ? `Welcome to Quiz Forge! Your free code unlocked ${item.title}. After this, ${PRICE_LINE}.`
            : successVia === 'purchase'
            ? `Thanks for your purchase. ${item.title} is yours for good.`
            : successVia === 'code'
              ? `${item.title} is now unlocked on your account.${viewer.code ? ` Uses left on your code: ${viewer.code.usesLeft}.` : ''}`
              : `${item.title} is unlocked on your account.`}
        </p>
        <a className="qf-btn qf-btn-primary qf-btn-lift" href={`/library/${item.slug}`}>
          Open now <ArrowIcon />
        </a>
      </div>
    )
  }

  if (view === 'confirming') {
    return (
      <div className="qf-success" role="status" aria-live="polite">
        <span className="qf-spinner" aria-hidden="true" />
        <h3>Confirming your payment…</h3>
        <p>We’re checking with Whop that the payment went through. This takes a few seconds.</p>
      </div>
    )
  }

  if (view === 'joining') {
    return (
      <div className="qf-success" role="status" aria-live="polite">
        <span className="qf-spinner" aria-hidden="true" />
        <h3>Setting up your membership…</h3>
        <p>Whop is confirming your payment. Then your free code unlocks this topic. This takes a few seconds.</p>
      </div>
    )
  }

  if (view === 'join' && viewer.user) {
    return (
      <div className="qf-unlock-actions">
        <button type="button" className="qf-link-btn" onClick={() => setView('options')}>
          ← Back to unlock options
        </button>
        <p className="qf-checkout-title">
          <strong>Quiz Forge membership</strong> · ${MEMBERSHIP_ONE_TIME_USD}.00 one time
        </p>
        <div className="qf-checkout">
          <Suspense fallback={<div className="qf-checkout-loading">Loading secure checkout…</div>}>
            <CheckoutPanel
              planId={COMMUNITY_PLAN_ONE_TIME}
              slug={item.slug}
              userId={viewer.user.id}
              email={viewer.user.email}
              theme={theme}
              onPaid={() => void onJoined()}
              purpose="community"
            />
          </Suspense>
        </div>
        <p className="qf-fine">
          Your membership comes with one free code. It unlocks <strong>{item.title}</strong> as soon as the payment goes
          through. After that, {PRICE_LINE}.
        </p>
      </div>
    )
  }

  if (view === 'checkout' && viewer.user) {
    const plan = PLAN_IDS[item.slug]
    return (
      <div className="qf-unlock-actions">
        <button type="button" className="qf-link-btn" onClick={() => setView('options')}>
          ← Back to unlock options
        </button>
        <p className="qf-checkout-title">
          <strong>{item.title}</strong> · ${item.price.toFixed(2)} one time
        </p>
        <div className="qf-checkout">
          <Suspense fallback={<div className="qf-checkout-loading">Loading secure checkout…</div>}>
            <CheckoutPanel
              planId={plan}
              slug={item.slug}
              userId={viewer.user.id}
              email={viewer.user.email}
              theme={theme}
              onPaid={onPaid}
            />
          </Suspense>
        </div>
        {viewer.user.email && (
          <p className="qf-fine">Pay with your Whop email ({viewer.user.email}) so the purchase lands on this account.</p>
        )}
      </div>
    )
  }

  if (!viewer.user) {
    return (
      <div className="qf-unlock-actions">
        <a className="qf-btn qf-btn-primary qf-btn-block" href={loginHref(returnTo)}>
          Sign in with Whop to unlock
        </a>
        <p className="qf-fine">
          Quiz Forge members get one free code for any topic. After that, {PRICE_LINE}.
        </p>
      </div>
    )
  }

  const usedUp = !!viewer.code && viewer.code.usesLeft === 0

  return (
    <div className="qf-unlock-actions">
      <section className="qf-option" aria-labelledby={`code-${item.slug}`}>
        <h3 id={`code-${item.slug}`} className="qf-option-title">
          <KeyIcon size={16} /> Use your free code
        </h3>
        {!viewer.member ? (
          <>
            <p className="qf-fine">
              Join Quiz Forge for ${MEMBERSHIP_ONE_TIME_USD}, once. Your membership code unlocks this topic, study guide and
              practice test, right away.
            </p>
            <button type="button" className="qf-btn qf-btn-primary qf-btn-block qf-btn-lift" onClick={() => setView('join')}>
              Join for ${MEMBERSHIP_ONE_TIME_USD} and unlock this topic <ArrowIcon />
            </button>
            <div className="qf-row">
              <button type="button" className="qf-link-btn" onClick={onCheckAgain} disabled={busy === 'check'}>
                {busy === 'check' ? 'Checking…' : 'Already a member? Check again'}
              </button>
            </div>
          </>
        ) : usedUp ? (
          <p className="qf-fine">
            Your code <strong>{viewer.code!.code}</strong> has already been used, so it can’t unlock this one. A new code is never
            issued, but you can buy this topic below.
          </p>
        ) : (
          <form className="qf-redeem" onSubmit={onRedeem} noValidate>
            <label className="qf-label" htmlFor={`code-input-${item.slug}`}>
              Enter your code
            </label>
            <div className="qf-row">
              <input
                ref={inputRef}
                id={`code-input-${item.slug}`}
                className="qf-input"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="QF-XXXX-XXXX"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={20}
                aria-invalid={!!error}
              />
              <button type="submit" className="qf-btn qf-btn-primary" disabled={busy === 'redeem'}>
                {busy === 'redeem' ? 'Checking…' : 'Redeem'}
              </button>
            </div>
            {viewer.code ? (
              <p className="qf-fine">
                Uses left on your code: <strong>{viewer.code.usesLeft}</strong>. Each use unlocks one guide + test bundle.
              </p>
            ) : (
              <p className="qf-fine">
                No code yet?{' '}
                <button type="button" className="qf-link-btn" onClick={onGetCode} disabled={busy === 'code'}>
                  {busy === 'code' ? 'Getting your code…' : 'Get my free code'}
                </button>
              </p>
            )}
          </form>
        )}
      </section>

      <div className="qf-or" aria-hidden="true">
        <span>or</span>
      </div>

      <section className="qf-option">
        <h3 className="qf-option-title">Buy it for good</h3>
        <button type="button" className="qf-btn qf-btn-primary qf-btn-block qf-btn-lift" disabled={!PLAN_IDS[item.slug]} onClick={() => setView('checkout')}>
          Buy for ${item.price} <ArrowIcon />
        </button>
        <p className="qf-fine">{PLAN_IDS[item.slug] ? 'One-time payment through Whop. The guide and test are both included.' : 'Checkout is not available for this bundle yet.'}</p>
      </section>

      {error && (
        <p className="qf-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** The "My free codes" panel. Opening it as a member issues the code (once, ever) on the server. */
export function CodesPanel({
  viewer,
  onViewer,
  openSignal,
}: {
  viewer: Viewer
  onViewer: (v: Viewer) => void
  /** Bumped by the header button: scrolls here and opens the code. */
  openSignal: number
}) {
  const ref = useRef<HTMLElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function open() {
    if (!viewer.user || !viewer.member || viewer.code) return
    setBusy(true)
    setError(null)
    try {
      const result = await openMyCode()
      onViewer(result.viewer)
      if (!result.ok) setError(ERROR_MESSAGES[result.error])
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!openSignal) return
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    ref.current?.focus({ preventScroll: true })
    void open()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal])

  async function copy() {
    if (!viewer.code) return
    try {
      await navigator.clipboard.writeText(viewer.code.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Copy didn’t work here. Select the code and copy it by hand.')
    }
  }

  async function checkAgain() {
    setBusy(true)
    setError(null)
    try {
      const result = await openMyCode()
      onViewer(result.viewer)
      if (!result.ok) setError(ERROR_MESSAGES[result.error])
    } catch {
      setError(ERROR_MESSAGES.unavailable)
    } finally {
      setBusy(false)
    }
  }

  const code = viewer.code
  let body: React.ReactNode
  if (!viewer.user) {
    body = (
      <>
        <p>Sign in with Whop and join Quiz Forge to get one personal code that unlocks any one topic.</p>
        <a className="qf-btn qf-btn-ink" href={loginHref('/#codes')}>
          Sign in with Whop
        </a>
      </>
    )
  } else if (!viewer.member) {
    body = (
      <>
        <p>Your Quiz Forge membership includes a code for one topic. After joining, sign in with the same Whop account and check again.</p>
        <div className="qf-row">
          <a className="qf-btn qf-btn-primary" href={COMMUNITY_URL} target="_blank" rel="noreferrer">
            Join the Quiz Forge community
          </a>
          <button type="button" className="qf-btn qf-btn-ghost" onClick={checkAgain} disabled={busy}>
            {busy ? 'Checking…' : 'I’ve joined, check again'}
          </button>
        </div>
      </>
    )
  } else if (!code) {
    body = (
      <>
        <p>You’re a community member. Your code is waiting: one code per account, good for two unlocks.</p>
        <button type="button" className="qf-btn qf-btn-primary" onClick={open} disabled={busy}>
          {busy ? 'Getting your code…' : 'Reveal my code'}
        </button>
      </>
    )
  } else {
    const redeemed = code.redeemed.map((s) => findItem(s)?.title ?? s)
    body = (
      <>
        <div className={code.usesLeft === 0 ? 'qf-code-box is-spent' : 'qf-code-box'}>
          <code className="qf-code" aria-label={`Your code: ${code.code.split('').join(' ')}`}>
            {code.code}
          </code>
          <button type="button" className="qf-btn qf-btn-ghost qf-btn-sm" onClick={copy} disabled={code.usesLeft === 0}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="qf-uses">
          <span className="qf-use-dots" aria-hidden="true">
            {Array.from({ length: code.usesAllowed }, (_, i) => (
              <span key={i} className={i < code.usesLeft ? 'qf-dot is-left' : 'qf-dot'} />
            ))}
          </span>
          uses left: <strong>{code.usesLeft}</strong>
        </p>
        {redeemed.length > 0 && <p className="qf-fine">Unlocked with this code: {redeemed.join(', ')}.</p>}
        <p className="qf-fine">
          {code.usesLeft > 0
            ? 'Open any locked card and enter it. It only works on your account, so sharing it does nothing.'
            : `This code is used up and a new one is never issued. Everything can still be bought: ${PRICE_LINE}.`}
        </p>
      </>
    )
  }

  return (
    <section id="codes" ref={ref} tabIndex={-1} className="qf-wrap qf-section qf-codes-section" aria-labelledby="codes-title">
      <div className="qf-panel qf-codes-card">
        <span className="qf-unlock-icon">
          <KeyIcon size={24} />
        </span>
        <div className="qf-codes-body">
          <h2 id="codes-title">My free codes</h2>
          {body}
          {error && (
            <p className="qf-alert" role="alert">
              {error}
            </p>
          )}
          {viewer.notice && <p className="qf-fine qf-notice">{viewer.notice}</p>}
        </div>
      </div>
    </section>
  )
}
