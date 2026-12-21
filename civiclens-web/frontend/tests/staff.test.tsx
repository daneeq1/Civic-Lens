import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import type { ServiceRequestDto, UserDto, VerificationReviewDto } from '@civiclens/shared'
import { AdminVerificationsPage } from '@/features/admin/AdminVerificationsPage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { RequestDetail } from '@/features/services/RequestDetail'
import { media, ok, serve, show, USER } from './helpers'

const ADMIN: UserDto = { ...USER, role: 'admin', officialApproved: true }
const META = { total: 1, page: 1, limit: 20, pages: 1 }
const ITEM: VerificationReviewDto = {
  id: 'v1', userId: 'u2', userName: 'Kofi Mensah', userEmail: 'kofi@example.com', status: 'pending', cardNumber: 'GHA-000000000-0', cardHint: 'GHA-•••••0000-0',
  dateOfBirth: '1990-01-01T00:00:00Z', phoneNumber: null, reason: null, submittedAt: '2026-01-01T00:00:00Z', reviewedAt: null,
}
const REQUEST: ServiceRequestDto = {
  id: 'r1', trackingCode: 'SRV-2026-000001', serviceCode: 'building_permit', type: 'Building Permit', title: 'Building Permit', description: 'A kiosk.',
  department: 'Works', status: 'submitted', assignedTo: null, estimatedCompletion: null, requesterName: 'Kofi Mensah', events: [],
  createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
}
const bodies = (fetchMock: ReturnType<typeof serve>, method: string) =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === method).map(([, init]) => JSON.parse(String(init?.body)) as unknown)

it('does not send a half-written reason for declining along with an approval', async () => {
  const fetchMock = serve({ 'GET /admin/verifications': ok([ITEM], META), 'POST /admin/verifications/v1/review': ok(null) })
  show(<AdminVerificationsPage />, { user: ADMIN })
  await userEvent.click(await screen.findByRole('button', { name: 'Decline' }))
  await userEvent.type(screen.getByLabelText('Reason'), 'Looks forged')
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  await userEvent.click(screen.getByRole('button', { name: 'Verify' }))
  await userEvent.click(screen.getAllByRole('button', { name: 'Verify' }).at(-1)!)
  expect(await screen.findByText('Identity verified')).toBeVisible()
  expect(bodies(fetchMock, 'POST')).toEqual([{ decision: 'verified' }])
})

it.each([['a table', '768px'], ['cards', 'none']])('opens an account from its name and from its row, in %s', async (_look, query) => {
  media(query)
  serve({ 'GET /admin/users': ok([{ ...USER, id: 'u2' }], META) })
  show(<AdminUsersPage />, { user: ADMIN })
  await userEvent.click(await screen.findByText('ama@example.com'))
  expect(screen.getByRole('dialog', { name: 'Ama Boateng' })).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  screen.getByRole('button', { name: 'Ama Boateng' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('dialog', { name: 'Ama Boateng' })).toBeVisible()
})

it('empties the note once it was sent, so that it is not sent again with the next change', async () => {
  const fetchMock = serve({ 'GET /service-requests/r1': ok(REQUEST), 'PATCH /service-requests/r1': ok(REQUEST) })
  show(<RequestDetail id="r1" staff onClose={() => undefined} />, { user: ADMIN })
  const note = await screen.findByLabelText(/^Note to the requester/)
  await userEvent.type(note, 'Please bring the site plan.')
  await userEvent.click(screen.getByRole('button', { name: 'Update' }))
  await waitFor(() => expect(note).toHaveValue(''))
  expect(bodies(fetchMock, 'PATCH')).toMatchObject([{ note: 'Please bring the site plan.' }])
})
