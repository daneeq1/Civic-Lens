import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { DEFAULT_PREFERENCES, type IssueDto, type UserDto } from '@civiclens/shared'
import { queryClient, SESSION_KEY } from '@/app/queryClient'
import { Toasts } from '@/components/ui/Toasts'

export const USER: UserDto = {
  id: 'u1', email: 'ama@example.com', displayName: 'Ama Boateng', phoneNumber: null, photoUrl: null, role: 'citizen', district: null,
  region: 'Ashanti Region', constituency: null, party: null, ministry: null, assemblyRole: null, serviceNumber: null, rank: null, issueCategories: [], officialApproved: false,
  isVerified: false, status: 'active', preferences: DEFAULT_PREFERENCES, createdAt: '2026-01-01T00:00:00Z', lastLoginAt: null,
}
export const ISSUE: IssueDto = {
  id: 'i1', trackingCode: 'ISS-2026-000001', title: 'Deep pothole near the market', description: 'Cars are damaged every day.', category: 'roads',
  status: 'submitted', latitude: 6.69, longitude: -1.63, address: null, district: null, region: 'Ashanti Region', constituency: 'Bantama', mp: null,
  localGovernmentOffice: null, imageUrls: [], reporterId: 'u2', reporterName: 'Kofi Mensah', isAnonymous: false, assignedTo: null,
  department: 'roads', priority: 'medium', dueAt: '2026-01-03T00:00:00Z', upvotes: 4, commentCount: 2, hasUpvoted: false,
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', acknowledgedAt: null, resolvedAt: null, resolutionNotes: null,
}

type Answer = { status?: number; body: unknown } | (() => Promise<Response>)
export const ok = (data: unknown, meta?: unknown): Answer => ({ body: { success: true, data, ...(meta !== undefined && { meta }) } })
export const fail = (status: number, code: string, message: string, fields?: Record<string, string>): Answer => ({
  status,
  body: { success: false, error: { code, message, ...(fields && { fields }) } },
})

/** Stands in for the server at the network edge. The real API is used by the end-to-end tests. */
export function serve(answers: Record<string, Answer>) {
  const fetchMock = vi.fn((url: string, init: RequestInit = {}) => {
    const path = url.replace('/api/v1', '').split('?')[0]
    const answer = answers[`${init.method ?? 'GET'} ${path}`]
    if (!answer) return Promise.reject(new TypeError(`Unexpected request: ${init.method} ${url}`))
    if (typeof answer === 'function') return answer()
    return Promise.resolve(new Response(JSON.stringify(answer.body), { status: answer.status ?? 200 }))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

/** Makes these media queries match, such as the wide screen or the dark system theme. */
export function media(...matching: string[]) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => Object.assign(new EventTarget(), { media: query, matches: matching.some((m) => query.includes(m)) }) as unknown as MediaQueryList)
}

export function show(element: ReactNode, { user = USER as UserDto | null, path = '/' } = {}) {
  queryClient.setQueryData(SESSION_KEY, user)
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [path] })
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toasts />
    </QueryClientProvider>,
  )
  return router
}
