import { useEffect, useState } from 'react'

import type { Theme } from '../brand'
import type { Viewer } from '../access'
import { MEMBERSHIP_ONE_TIME_USD } from '../config'
import { AccountMenu, Logo, ThemeToggle } from './ui'

function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

export function SiteHeader({
  viewer,
  theme,
  onToggleTheme,
  returnTo,
  onCodes,
  home = false,
}: {
  viewer: Viewer
  theme: Theme
  onToggleTheme: () => void
  returnTo: string
  onCodes?: () => void
  /** The landing page shows its section links and the "Join" button. */
  home?: boolean
}) {
  const scrolled = useScrolled()
  const nav = (href: string) => (home ? href : `/${href}`)

  return (
    <header className={scrolled ? 'qf-header is-scrolled' : 'qf-header'}>
      <div className={viewer.user ? 'qf-wrap qf-header-row qf-signed-in' : 'qf-wrap qf-header-row'}>
        <a href="/" className="qf-logo" aria-label="Quiz Forge home">
          <Logo />
        </a>
        <nav aria-label="Main" className="qf-nav">
          <a href={nav('#library')}>Study library</a>
          <a href={nav('#how')}>How it works</a>
        </nav>
        <div className="qf-header-actions">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <AccountMenu viewer={viewer} returnTo={returnTo} onCodes={onCodes} />
          {home && (
            <a href="#unlock" className="qf-btn qf-btn-primary qf-btn-sm qf-hide-sm">
              Join from ${MEMBERSHIP_ONE_TIME_USD}
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
