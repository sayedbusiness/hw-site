import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'
import { DatabaseProvider } from 'whop-database/react'

import { LOGO_URL, THEME_SCRIPT } from '../brand'
import { SITE_CSS } from '../components/site-css'
import { Logo } from '../components/ui'
import { APP_ID } from '../config'

const TITLE = 'Quiz Forge: Study guides and practice tests'
const DESCRIPTION =
  'Study smarter with Quiz Forge study guides and practice tests. Instant feedback and an explanation for every answer.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: TITLE,
      },
      { name: 'description', content: DESCRIPTION },
      { name: 'theme-color', content: '#0f1b2a' },
      { property: 'og:site_name', content: 'Quiz Forge' },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: LOGO_URL },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:image', content: LOGO_URL },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      { rel: 'icon', type: 'image/webp', href: LOGO_URL },
      { rel: 'apple-touch-icon', href: LOGO_URL },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

/** Branded 404 for any unknown address. The server still answers with a 404 status. */
function NotFoundPage() {
  return (
    <div className="qf">
      <style>{SITE_CSS}</style>
      <meta name="robots" content="noindex" />
      <header className="qf-header">
        <div className="qf-wrap qf-header-row">
          <a href="/" className="qf-logo" aria-label="Quiz Forge home">
            <Logo />
          </a>
        </div>
      </header>
      <main id="main" className="qf-wrap qf-section" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <p className="qf-eyebrow">404</p>
        <h1 style={{ fontSize: 'clamp(30px,5vw,44px)', fontWeight: 800, marginTop: 8 }}>We couldn&rsquo;t find that page</h1>
        <p className="qf-sub" style={{ margin: '12px auto 28px', maxWidth: 460 }}>
          The link may be old or mistyped. Start from the library, or try the free Biology practice test.
        </p>
        <div className="qf-hero-ctas" style={{ justifyContent: 'center' }}>
          <a href="/#library" className="qf-btn qf-btn-primary">
            Browse the library
          </a>
          <a href="/biology" className="qf-btn qf-btn-ghost">
            Try the free practice test
          </a>
        </div>
      </main>
    </div>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <DatabaseProvider appId={APP_ID}>{children}</DatabaseProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
