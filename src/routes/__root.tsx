import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'
import { DatabaseProvider } from 'whop-database/react'

import { LOGO_URL, THEME_SCRIPT } from '../brand'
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
})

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
