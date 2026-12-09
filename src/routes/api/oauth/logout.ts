import { createFileRoute } from '@tanstack/react-router'

import { clearSession } from '@/lib/session'

export const Route = createFileRoute('/api/oauth/logout')({
  server: {
    handlers: {
      GET: () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } }),
      POST: ({ request }) => {
        if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response('Forbidden', { status: 403 })
        clearSession()
        return new Response(null, { status: 303, headers: { Location: '/' } })
      },
    },
  },
})
