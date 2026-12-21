import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LANGUAGES, translate } from '@civiclens/shared'
import { NotFound, RouteError } from '@/app/RouteError'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Layout'
import { describeDevice } from '@/features/profile/device'
import { VerificationPage } from '@/features/settings/VerificationPage'
import { QUIET } from './quiet'
import { useT } from '@/hooks/useSession'
import { ok, serve, show, USER } from './helpers'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { render } from '@testing-library/react'

describe('building blocks', () => {
  it('closes a dialog with its button and names it', async () => {
    const close = vi.fn()
    show(<Modal title="Export Report" onClose={close}>Content</Modal>)
    expect(screen.getByRole('dialog', { name: 'Export Report' })).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(close).toHaveBeenCalledOnce()
  })
  it('hides paging for one page and stops at the ends', async () => {
    const go = vi.fn()
    show(
      <>
        <Pagination meta={{ total: 5, page: 1, limit: 20, pages: 1 }} onPage={go} />
        <Pagination meta={{ total: 50, page: 3, limit: 20, pages: 3 }} onPage={go} />
      </>,
    )
    expect(screen.getAllByRole('navigation')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Next' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
    expect(go).toHaveBeenCalledWith(2)
  })
  it('shows a page instead of a blank screen when a page crashes', async () => {
    QUIET()
    const Crash = () => {
      throw new Error('boom')
    }
    render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <Crash />, errorElement: <RouteError /> }])} />)
    expect(await screen.findByText('Something went wrong')).toBeVisible()
    expect(screen.queryByText(/boom/)).toBeNull()
  })
  it('explains unknown addresses', () => {
    show(<NotFound />)
    expect(screen.getByRole('link', { name: 'Go to Home' })).toHaveAttribute('href', '/')
  })
})

it('speaks every language of the original app', () => {
  const Home = () => useT()('home')
  for (const { code } of LANGUAGES) {
    show(<p data-testid={code}><Home /></p>, { user: { ...USER, preferences: { ...USER.preferences, language: code } } })
    expect(screen.getByTestId(code)).toHaveTextContent(translate(code, 'home'))
  }
})

it('describes devices', () => {
  expect(describeDevice('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/140.0 Safari/537.36')).toBe('Chrome on Windows')
  expect(describeDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Version/19.0 Safari/604.1')).toBe('Safari on iOS')
  expect(describeDevice(null)).toBe('Unknown device')
})

describe('identity check', () => {
  const state = { status: 'none', cardHint: null, reason: null, submittedAt: null, reviewedAt: null }
  it('accepts only the format of the card and a past date of birth', async () => {
    const fetchMock = serve({ 'GET /verification': ok(state), 'POST /verification': ok({ ...state, status: 'pending', cardHint: '…89-1' }) })
    show(<VerificationPage />)
    const card = await screen.findByLabelText('Ghana Card Number')
    await userEvent.type(card, '123')
    await userEvent.click(screen.getByRole('button', { name: 'Verify My Identity' }))
    expect(await screen.findByText('Invalid Ghana Card format')).toBeVisible()
    await userEvent.clear(card)
    await userEvent.type(card, 'gha-123456789-1')
    await userEvent.type(screen.getByLabelText('Date of Birth'), '1990-05-17')
    await userEvent.click(screen.getByRole('button', { name: 'Verify My Identity' }))
    expect(await screen.findByText(/being reviewed/)).toBeVisible()
    expect(JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1]?.body))).toMatchObject({ cardNumber: 'GHA-123456789-1', dateOfBirth: '1990-05-17' })
    expect(screen.queryByLabelText('Ghana Card Number')).toBeNull()
  })
})
