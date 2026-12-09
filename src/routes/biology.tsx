import { createFileRoute } from '@tanstack/react-router'
import { page } from '@whop/cli/pages'
import html from '../source.html?raw'

export const Route = createFileRoute('/biology')({
  staticData: page('pg_Bq7mR2xLk9Td'),
  server: {
    handlers: {
      GET: () =>
        new Response(html, {
          headers: { 'content-type': 'text/html; charset=utf-8' },
        }),
    },
  },
})
