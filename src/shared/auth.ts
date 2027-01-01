/** GIIT local identity API client. Passwords are sent only to the GIIT API over the same-origin session. */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
export type GiitSession = {
  authenticated: boolean
  user?: { id: string; displayName: string; roles: string[]; permissions: string[] }
  portalReady?: boolean
}
export class AuthServiceError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message); this.name = 'AuthServiceError'
  }
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 10000)
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init, credentials: 'include', signal: controller.signal,
      headers: { Accept: 'application/json', ...init?.headers },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AuthServiceError('The GIIT authentication service took too long to respond. You can retry or contact GIIT ICT support.')
    }
    throw new AuthServiceError('The GIIT authentication service cannot be reached. Please try again later.')
  } finally {
    window.clearTimeout(timeout)
  }
  if (!response.ok) {
    const status = response.status
    let message = status === 401 ? 'Invalid username or password.' :
      status === 403 ? 'This request was rejected for security reasons.' :
      status === 404 || status === 501 ? 'The GIIT authentication API is not available.' :
      status >= 500 ? 'The GIIT authentication service is temporarily unavailable.' :
      'The sign-in request could not be completed.'
    try {
      const body = await response.json() as { error?: string }
      if (body.error) message = body.error
    } catch { /* retain safe fallback */ }
    throw new AuthServiceError(message, status)
  }
  if (response.status === 204) return undefined as T
  if (!(response.headers.get('content-type') || '').includes('application/json')) {
    throw new AuthServiceError('The GIIT API returned an unexpected response.')
  }
  try { return await response.json() as T }
  catch { throw new AuthServiceError('The GIIT authentication service returned an invalid response.') }
}
export const giitAuth = {
  getSession: () => request<GiitSession>('/auth/session'),
  signIn: (username: string, password: string) => request<{ authenticated: boolean }>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  }),
  signOut: () => request<void>('/auth/logout', { method: 'POST' }),
}
