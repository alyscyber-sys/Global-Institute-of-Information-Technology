/** GIIT portal API client — fails closed when backend services are unavailable. */
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number, public readonly code?: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers: { Accept: 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError('The GIIT portal service cannot be reached. Please try again later.', 0, 'NETWORK_ERROR')
  }

  if (!response.ok) {
    const status = response.status
    let message = status === 401
      ? 'Your session has expired. Please sign in again.'
      : status === 403
        ? 'You do not have permission to access this resource.'
        : status === 404 || status === 501
          ? 'This portal service is not yet configured. Contact IT support.'
          : status >= 500
            ? 'The GIIT portal service is temporarily unavailable.'
            : 'The request could not be completed.'

    try {
      const body = await response.json() as { error?: string; code?: string }
      if (body.error) message = body.error
      if (body.code) {
        throw new ApiError(message, status, body.code)
      }
    } catch (e) {
      if (e instanceof ApiError) throw e
      /* retain safe fallback */
    }
    throw new ApiError(message, status)
  }

  if (response.status === 204) return undefined as T
  if (!(response.headers.get('content-type') || '').includes('application/json')) {
    throw new ApiError('The GIIT API returned an unexpected response.', response.status, 'INVALID_RESPONSE')
  }
  try { return await response.json() as T }
  catch { throw new ApiError('The GIIT portal service returned an invalid response.', response.status, 'PARSE_ERROR') }
}

export const giitApi = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }),
  patch: <T>(path: string, body: unknown) => request<T>(path, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }),
  delete: <T>(path: string, body?: unknown) => request<T>(path, { method: 'DELETE', headers: body === undefined ? undefined : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }),
}