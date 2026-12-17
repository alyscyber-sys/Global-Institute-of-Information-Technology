/** Institution data from the GIIT backend — fetched via API, fails closed if unavailable. */

import { giitApi } from '@/shared/api'
import { ApiError } from '@/shared/api'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

// Generic fetch that throws ApiError on network/4xx/5xx instead of crashing
async function fetchJson<T>(path: string): Promise<T> {
  const res = await giitApi.get<T>(path)
  return res
}

export interface Institution {
  name: string
  short: string
  city: string
  email: string
  phone: string
  currentYear: string
  currentSemester: string
}

export interface Programme {
  code: string
  name: string
  college: string
  level: 'Undergraduate' | 'Postgraduate' | 'Diploma' | 'Certificate'
  years: number
  intake: string
  mode: 'Day' | 'Evening' | 'Weekend' | 'Distance'
  feesUgx: number
  minPoints: string
}

export interface College {
  code: string
  name: string
}

/** Core institution metadata — throws ApiError if backend is unreachable. */
export async function getInstitution(): Promise<Institution> {
  try {
    const inst = await fetchJson<Institution>('/institution')
    return inst
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** All academic programmes — throws ApiError if backend is unreachable. */
export async function getProgrammes(): Promise<Programme[]> {
  try {
    const data = await fetchJson<{ programmes: Programme[] }>('/programmes')
    return data.programmes
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** All configured colleges — throws ApiError if backend is unreachable. */
export async function getColleges(): Promise<College[]> {
  try {
    const data = await fetchJson<{ colleges: College[] }>('/colleges')
    return data.colleges
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

export { API_BASE }

export function formatUgx(value: number): string {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    maximumFractionDigits: 0,
  }).format(value)
}
