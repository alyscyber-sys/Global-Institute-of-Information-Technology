interface Env {
  ASSETS: Fetcher
}

const API_ORIGIN = 'https://global-institute-of-information.onrender.com'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const incoming = new URL(request.url)

    // Keep API and health traffic on the GIIT website's own origin.
    if (incoming.pathname.startsWith('/api/') || incoming.pathname.startsWith('/health/')) {
      const upstream = new URL(incoming.pathname + incoming.search, API_ORIGIN)
      const headers = new Headers(request.headers)
      headers.set('x-forwarded-host', incoming.host)
      headers.set('x-forwarded-proto', 'https')

      const proxyRequest = new Request(upstream, {
        method: request.method,
        headers,
        body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
        redirect: 'manual'
      })

      return fetch(proxyRequest)
    }

    // Serve the current build entrypoint and prevent a stale HTML shell from referencing old assets.
    if (incoming.pathname === '/' || incoming.pathname === '/index.html') {
      const indexUrl = new URL('/giit-lecturer-live-c9f47a8.html', incoming.origin)
      const response = await env.ASSETS.fetch(new Request(indexUrl, request))
      const headers = new Headers(response.headers)
      headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
    }

    return env.ASSETS.fetch(request)
  }
}
