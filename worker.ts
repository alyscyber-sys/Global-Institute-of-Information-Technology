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

    // Let Cloudflare Assets serve the Vite build entrypoint and SPA routes.
    // Never cache HTML: browsers must always receive the current manifest of
    // hashed JS/CSS files after deployment. Hashed assets remain cacheable.
    const assetResponse = await env.ASSETS.fetch(request)
    const contentType = assetResponse.headers.get('content-type') || ''
    if (contentType.includes('text/html')) {
      const headers = new Headers(assetResponse.headers)
      headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
      headers.set('Pragma', 'no-cache')
      headers.set('Expires', '0')
      headers.set('CDN-Cache-Control', 'no-store')
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers
      })
    }
    return assetResponse
  }
}
