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
    // Bypass any edge-level "cache everything" rule for document requests.
    // A unique internal query prevents an older HTML manifest being reused,
    // while leaving the browser-visible URL unchanged and hashed assets cached.
    const isDocumentRequest =
      request.method === 'GET' && (request.headers.get('accept') || '').includes('text/html')
    const assetRequest = isDocumentRequest
      ? (() => {
          const freshUrl = new URL(request.url)
          // Cache rules may ignore query strings. Use a unique internal SPA path
          // so the asset binding must resolve the current index.html manifest.
          freshUrl.pathname = '/__giit_document_' + crypto.randomUUID()
          return new Request(freshUrl.toString(), request)
        })()
      : request
    const assetResponse = await env.ASSETS.fetch(assetRequest)
    const contentType = assetResponse.headers.get('content-type') || ''
    if (incoming.pathname === '/firebase-messaging-sw.js') {
      const headers = new Headers(assetResponse.headers)
      headers.set('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0')
      headers.set('Service-Worker-Allowed', '/')
      return new Response(assetResponse.body, { status: assetResponse.status, statusText: assetResponse.statusText, headers })
    }
    if (contentType.includes('text/html')) {
      const headers = new Headers(assetResponse.headers)
      headers.set('Cache-Control', 'private, no-store, no-cache, must-revalidate, max-age=0')
      headers.set('Pragma', 'no-cache')
      headers.set('Expires', '0')
      headers.set('CDN-Cache-Control', 'no-store')
      // Cloudflare-specific directive takes precedence over generic CDN cache
      // rules and prevents stale HTML from surviving an asset deployment.
      headers.set('Cloudflare-CDN-Cache-Control', 'no-store')
      headers.set('X-GIIT-Asset-Manifest', 'campus-news-publish-20270101')
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers
      })
    }
    return assetResponse
  }
}
