import { useEffect, useState } from 'react'

import { LOGO_URL, THEME_KEY } from '../brand'
import type { Theme } from '../brand'
import type { Viewer } from '../access'
import { loginHref } from '../access'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const root = document.documentElement
    setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light')
    function onStorage(e: StorageEvent) {
      if (e.key === THEME_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        root.dataset.theme = e.newValue
        setTheme(e.newValue)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function toggle() {
    const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {}
    setTheme(next)
  }

  return { theme, toggle }
}

export function LockIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.5" fill="currentColor" />
    </svg>
  )
}

export function UnlockedIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.5" fill="currentColor" />
    </svg>
  )
}

export function CheckIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowIcon() {
  return (
    <svg className="qf-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function KeyIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8" cy="15" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="qf-theme"
      onClick={onToggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      <svg className="qf-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
      <svg className="qf-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
      </svg>
    </button>
  )
}

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <>
      <img className={small ? 'qf-logo-img qf-logo-img-sm' : 'qf-logo-img'} src={LOGO_URL} alt="" width={36} height={36} />
      <span className="qf-logo-text">Quiz Forge</span>
    </>
  )
}

function Avatar({ name, src }: { name: string; src: string | null }) {
  const [broken, setBroken] = useState(false)
  if (src && !broken) {
    return <img className="qf-avatar" src={src} alt="" width={32} height={32} onError={() => setBroken(true)} />
  }
  return (
    <span className="qf-avatar qf-avatar-initial" aria-hidden="true">
      {name.trim().charAt(0).toUpperCase() || 'Q'}
    </span>
  )
}

/** Header account area: sign in, or the signed-in user with "My free codes" and sign out. */
export function AccountMenu({
  viewer,
  returnTo,
  onCodes,
}: {
  viewer: Viewer
  returnTo: string
  onCodes?: () => void
}) {
  if (!viewer.user) {
    return (
      <a className="qf-btn qf-btn-ink qf-btn-sm" href={loginHref(returnTo)}>
        {/* One flex child, so the button gap does not widen the space before "with". */}
        <span>
          Sign in<span className="qf-hide-sm"> with Whop</span>
        </span>
      </a>
    )
  }

  const { user } = viewer
  return (
    <div className="qf-account">
      {onCodes && (
        <button type="button" className="qf-btn qf-btn-ghost qf-btn-sm qf-codes-btn" onClick={onCodes} aria-label="My free codes">
          <KeyIcon size={16} />
          <span className="qf-hide-sm" aria-hidden="true">
            My free codes
          </span>
        </button>
      )}
      <span className="qf-account-user" title={user.username ? `@${user.username}` : user.name}>
        <Avatar name={user.name} src={user.avatar} />
        <span className="qf-account-name qf-hide-sm">{user.name}</span>
        {viewer.staff && (
          <span className="qf-owner-badge" title="Owner or team member: everything is unlocked">
            Owner
          </span>
        )}
      </span>
      <form method="post" action="/api/oauth/logout" className="qf-signout-form">
        <button type="submit" className="qf-signout">
          Sign out
        </button>
      </form>
    </div>
  )
}
