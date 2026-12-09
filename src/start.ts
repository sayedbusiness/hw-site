import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start'

/** Defining a start instance replaces Start's default request middleware, so its CSRF check is added back. */
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

/** Session-independent pages that may be cached. Everything else depends on the visitor's session. */
const PUBLIC_PATHS = new Set(['/biology'])

/**
 * Frame protection only on the live site. The Whop editor and the sandbox preview frame the dev hosts, and
 * whop.com may embed the site, so those stay allowed.
 */
const isDevHost = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) || host.endsWith('.dev.whop.site')
const FRAME_ANCESTORS = "frame-ancestors 'self' https://whop.com https://*.whop.com"

function securityHeaders(headers: Headers, pathname: string, host: string) {
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), browsing-topics=()')
  if (!PUBLIC_PATHS.has(pathname)) headers.set('Cache-Control', 'private, no-store')
  if (pathname === '/library' || pathname.startsWith('/library/')) headers.set('X-Robots-Tag', 'noindex, nofollow')
  if (!isDevHost(host) && !headers.has('Content-Security-Policy')) headers.set('Content-Security-Policy', FRAME_ANCESTORS)
}

const securityMiddleware = createMiddleware().server(async ({ next, request, pathname }) => {
  const result = await next()
  const host = new URL(request.url).host
  try {
    securityHeaders(result.response.headers, pathname, host)
    return result
  } catch {
    // Immutable headers (e.g. Response.redirect): copy the response once.
    const response = new Response(result.response.body, result.response)
    securityHeaders(response.headers, pathname, host)
    return { ...result, response }
  }
})

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, securityMiddleware],
}))
