/** Portal / course-catalog data from the GIIT backend — fetched via API, fails closed if unavailable. */

import { giitApi } from '@/shared/api'
import { ApiError } from '@/shared/api'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

// Generic fetch that throws ApiError on network/4xx/5xx instead of crashing
async function fetchJson<T>(path: string): Promise<T> {
  const res = await giitApi.get<T>(path)
  return res
}

export interface Course {
  code: string
  title: string
  credits: number
  department: string
  level: 'Undergraduate' | 'Postgraduate' | 'Diploma' | 'Certificate'
  semester: string
  mode: 'Day' | 'Evening' | 'Weekend' | 'Distance'
  prerequisites?: string[]
  coRequirements?: string[]
}

export interface TimetableSlot {
  courseCode: string
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'
  startTime: string
  endTime: string
  room: string
}

export interface Invoice {
  id: string
  reference: string
  studentId: string
  amountUgx: number
  status: 'pending' | 'paid' | 'overdue' | 'writeoff'
  dueDate: string
  createdAt: string
}

export interface LibraryBook {
  isbn: string
  title: string
  author: string
  availableCopies: number
  totalCopies: number
  location: string
}

export interface SupportTicket {
  id: string
  title: string
  category: 'general' | 'academic' | 'billing' | 'technical' | 'other'
  status: 'open' | 'in-progress' | 'resolved' | 'closed'
  createdAt: string
  resolvedAt?: string
}

/** All courses in the catalogue — throws ApiError if backend is unreachable. */
export async function getCourses(): Promise<Course[]> {
  try {
    const data = await fetchJson<{ courses: Course[] }>('/courses')
    return data.courses
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** Timetable / schedule for a given semester — throws ApiError if backend is unreachable. */
export async function getTimetable(semester: string): Promise<TimetableSlot[]> {
  try {
    const data = await fetchJson<{ timetable: TimetableSlot[] }>(`/timetable?semester=${semester}`)
    return data.timetable
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** Student invoices — throws ApiError if backend is unreachable. */
export async function getInvoices(): Promise<Invoice[]> {
  try {
    const data = await fetchJson<{ invoices: Invoice[] }>('/invoices')
    return data.invoices
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** Library holdings — throws ApiError if backend is unreachable. */
export async function getLibraryBooks(): Promise<LibraryBook[]> {
  try {
    const data = await fetchJson<{ books: LibraryBook[] }>('/library/books')
    return data.books
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

/** Support tickets — throws ApiError if backend is unreachable. */
export async function getSupportTickets(): Promise<SupportTicket[]> {
  try {
    const data = await fetchJson<{ tickets: SupportTicket[] }>('/support/tickets')
    return data.tickets
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError('The GIIT portal service is temporarily unavailable.', 0, 'NETWORK_ERROR')
  }
}

export type { Course, TimetableSlot, Invoice, LibraryBook, SupportTicket }