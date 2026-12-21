import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Outlet, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { canViewAnalytics } from '@civiclens/shared'
import { GuestOnly, RequireRole, RequireUser } from '@/app/guards'
import { queryClient, SESSION_KEY } from '@/app/queryClient'
import { LoginPage } from '@/features/auth/LoginPage'
import { MpRegisterPage } from '@/features/auth/OfficialRegisterPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { useLogout } from '@/hooks/useSession'
import { fail, ok, serve, show, USER } from './helpers'

const body = (call: [string, RequestInit?] | undefined) => JSON.parse(String(call?.[1]?.body)) as Record<string, unknown>

describe('guards', () => {
  const app = (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="login" element="Login form" />
      </Route>
      <Route element={<RequireUser />}>
        <Route path="profile" element="My profile" />
        <Route element={<RequireRole allow={canViewAnalytics} />}>
          <Route path="analytics" element="Figures" />
        </Route>
      </Route>
      <Route path="*" element={<Outlet />} />
    </Routes>
  )
  it('send guests to the login and remember where they wanted to go', async () => {
    const router = show(app, { user: null, path: '/profile?tab=2' })
    expect(await screen.findByText('Login form')).toBeVisible()
    expect(router.state.location.state).toEqual({ from: '/profile?tab=2', expired: false })
    queryClient.setQueryData(SESSION_KEY, USER)
    expect(await screen.findByText('My profile')).toBeVisible()
  })
  it('keep people without the role out', async () => {
    show(app, { path: '/analytics' })
    expect(await screen.findByText("You don't have access to this page")).toBeVisible()
  })
  it('let an official in only after approval', async () => {
    show(app, { path: '/analytics', user: { ...USER, role: 'mp' } })
    expect(await screen.findByText("You don't have access to this page")).toBeVisible()
    queryClient.setQueryData(SESSION_KEY, { ...USER, role: 'mp', officialApproved: true })
    expect(await screen.findByText('Figures')).toBeVisible()
  })
})

describe('login', () => {
  it('checks the form before asking the server, then shows its refusal', async () => {
    const fetchMock = serve({ 'POST /auth/login': fail(401, 'INVALID_CREDENTIALS', 'Wrong email or password') })
    show(<LoginPage />, { user: null })
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByText('Please enter your password')).toBeVisible()
    expect(fetchMock).not.toHaveBeenCalled()
    await userEvent.type(screen.getByLabelText('Email'), 'AMA@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret')
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password')
    expect(body(fetchMock.mock.calls[0])).toEqual({ email: 'ama@example.com', password: 'secret' })
  })
  it('can show the password', async () => {
    show(<LoginPage />, { user: null })
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
  })
})

describe('registration', () => {
  it('puts a server error beside its field and never sends the confirmation', async () => {
    const fetchMock = serve({ 'POST /auth/register': fail(409, 'CONFLICT', 'Conflict', { email: 'This email is already registered' }) })
    show(<RegisterPage />, { user: null })
    await userEvent.type(screen.getByLabelText('Full Name'), 'Ama Boateng')
    await userEvent.type(screen.getByLabelText('Email'), 'ama@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret1')
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'secret1')
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: 'Create Account' }))
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('This email is already registered'))
    expect(body(fetchMock.mock.calls[0])).toEqual({
      role: 'citizen', displayName: 'Ama Boateng', email: 'ama@example.com', password: 'secret1', acceptedTerms: true,
    })
  })
  it('offers only the constituencies of the chosen region to an MP', async () => {
    show(<MpRegisterPage />, { user: null })
    expect(screen.getByLabelText('Constituency *')).toBeDisabled()
    await userEvent.selectOptions(screen.getByLabelText('Region *'), 'Ashanti Region')
    await userEvent.selectOptions(screen.getByLabelText('Constituency *'), 'Bantama')
    expect(screen.getByText('Registering as MP for:')).toBeVisible()
    await userEvent.selectOptions(screen.getByLabelText('Region *'), 'Volta Region')
    expect(screen.getByLabelText('Constituency *')).toHaveValue('')
    expect(screen.queryByRole('option', { name: /Bantama/ })).toBeNull()
  })
})

it('forgets everything about the person on sign-out', async () => {
  serve({ 'POST /auth/logout': ok(null) })
  function SignOut() {
    const logout = useLogout()
    return <button onClick={() => logout.mutate()}>Out</button>
  }
  show(<SignOut />)
  queryClient.setQueryData(['activity', 1], 'private')
  await userEvent.click(screen.getByText('Out'))
  await waitFor(() => expect(queryClient.getQueryData(SESSION_KEY)).toBeNull())
  expect(queryClient.getQueryData(['activity', 1])).toBeUndefined()
})
