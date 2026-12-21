import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { GuestOnly, RequireUser } from '@/app/guards'
import { queryClient, switchUser } from '@/app/queryClient'
import { LoginPage } from '@/features/auth/LoginPage'
import { OnboardingPage } from '@/features/auth/OnboardingPage'
import { AccountPage } from '@/features/settings/AccountPage'
import { NotificationSettingsPage } from '@/features/settings/NotificationSettingsPage'
import { api } from '@/services/api'
import { useDisplay } from '@/store/display'
import { onboardingStep, saveOnboardingStep } from '@/store/onboarding'
import { fail, ok, serve, show, USER } from './helpers'

const sent = (fetchMock: ReturnType<typeof serve>, call = 0) => JSON.parse(String(fetchMock.mock.calls[call]?.[1]?.body)) as unknown
const app = (
  <Routes>
    <Route path="welcome" element="Welcome page" />
    <Route path="login" element="Login form" />
    <Route element={<RequireUser />}>
      <Route path="onboarding" element={<OnboardingPage />} />
      <Route path="*" element="Home" />
    </Route>
  </Routes>
)

describe('first visit', () => {
  it('starts with the welcome page, later ones with the sign-in', async () => {
    show(app, { user: null })
    expect(await screen.findByText('Welcome page')).toBeVisible()
  })
  it('does not stand in the way of people who were here before', async () => {
    useDisplay.getState().change({ welcomed: true })
    show(app, { user: null })
    expect(await screen.findByText('Login form')).toBeVisible()
  })
  it('does not replace the sign-in for a link to a certain page', async () => {
    show(app, { user: null, path: '/issues/i1' })
    expect(await screen.findByText('Login form')).toBeVisible()
  })
})

describe('introduction', () => {
  it('saves the area, continues where it stopped, and appears only once', async () => {
    const fetchMock = serve({ 'PATCH /me': ok({ ...USER, district: 'Kumasi Metropolitan' }) })
    saveOnboardingStep(USER.id, 1)
    const router = show(app)
    expect(await screen.findByRole('heading', { name: 'Where do you live?' })).toBeVisible()
    expect(screen.getByLabelText(/^Region/)).toHaveValue('Ashanti Region')
    await userEvent.type(screen.getByLabelText(/^District/), 'Kumasi Metropolitan')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('heading', { name: 'Make it yours' })).toHaveFocus()
    expect(sent(fetchMock)).toEqual({ region: 'Ashanti Region', district: 'Kumasi Metropolitan' })
    expect(onboardingStep(USER.id)).toBe(2)
    await userEvent.click(screen.getByRole('button', { name: 'Go to CivicLens' }))
    expect(await screen.findByText('Home')).toBeVisible()
    expect(router.state.location.pathname).toBe('/')
    expect(onboardingStep(USER.id)).toBeNull()
  })
  it('keeps the step when the server refuses', async () => {
    serve({ 'PATCH /me': fail(400, 'BAD', 'Please try later') })
    saveOnboardingStep(USER.id, 1)
    show(app)
    await userEvent.type(await screen.findByLabelText(/^District/), 'K')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Please try later')
    expect(screen.getByRole('heading', { name: 'Where do you live?' })).toBeVisible()
  })
  it('shown again from the settings, does not come back by itself', async () => {
    show(app, { path: '/onboarding' })
    await userEvent.click(await screen.findByRole('button', { name: 'Continue' }))
    expect(await screen.findByRole('heading', { name: 'Where do you live?' })).toBeVisible()
    expect(onboardingStep(USER.id)).toBeNull()
  })
  it.each([
    [{ role: 'mp', officialApproved: true }, /In My Area/],
    [{ role: 'mp' }, /is being checked/],
    [{ role: 'admin', officialApproved: true }, /Administration/],
    [{ role: 'ngo' }, /report, follow and discuss/],
  ] as const)('tells each role only what it can really do: %o', async (changes, text) => {
    saveOnboardingStep(USER.id, 1)
    show(app, { user: { ...USER, ...changes } })
    expect(await screen.findByText(text)).toBeVisible()
    if (changes.role !== 'mp') expect(screen.queryByText(/In My Area/)).toBeNull()
  })
  it('can be skipped', async () => {
    saveOnboardingStep(USER.id, 0)
    show(app)
    await userEvent.click(await screen.findByRole('button', { name: 'Skip introduction' }))
    expect(await screen.findByText('Home')).toBeVisible()
    expect(onboardingStep(USER.id)).toBeNull()
  })
})

describe('signed out', () => {
  const site = (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<Link to="/login">To the sign-in</Link>} />
      </Route>
      <Route element={<RequireUser />}>
        <Route path="onboarding" element="Introduction" />
        <Route path="settings/security" element="Security page" />
        <Route path="*" element="Home" />
      </Route>
    </Routes>
  )
  const expire = async () => {
    serve({ 'GET /notifications': fail(401, 'UNAUTHORIZED', 'Please sign in') })
    await queryClient.fetchQuery({ queryKey: ['notifications'], queryFn: () => api.get('/notifications'), retry: false }).catch(() => null)
  }
  it('by the server: says so once, and returns to the same page', async () => {
    show(site, { path: '/settings/security' })
    await expire()
    expect(await screen.findByText('Your session has ended')).toBeVisible()
    await userEvent.click(screen.getByRole('link', { name: 'Sign Up' }))
    await userEvent.click(await screen.findByRole('link', { name: 'To the sign-in' }))
    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeVisible()
    expect(screen.queryByText('Your session has ended')).toBeNull()
  })
  it('by the server: signing in again leads back', async () => {
    const router = show(site, { path: '/settings/security' })
    await expire()
    expect(await screen.findByText('Your session has ended')).toBeVisible()
    switchUser(USER)
    expect(await screen.findByText('Security page')).toBeVisible()
    expect(router.state.location.pathname).toBe('/settings/security')
  })
  it('by choice: the next person starts at home, a new one with the introduction', async () => {
    const router = show(site, { path: '/settings/security' })
    switchUser(null)
    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeVisible()
    expect(screen.queryByText('Your session has ended')).toBeNull()
    saveOnboardingStep('u9', 0)
    switchUser({ ...USER, id: 'u9' })
    expect(await screen.findByText('Introduction')).toBeVisible()
    expect(router.state.location.pathname).toBe('/onboarding')
  })
})

describe('settings', () => {
  const account = (
    <Routes>
      <Route path="other" element="Another page" />
      <Route path="*" element={<><AccountPage /><Link to="/other">Leave</Link></>} />
    </Routes>
  )
  it('ask before a changed profile is left, and not after it was saved', async () => {
    serve({ 'PATCH /me': ok({ ...USER, displayName: 'Ama Serwaa' }) })
    const router = show(account)
    const name = screen.getByLabelText('Full Name')
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.clear(name)
    await userEvent.type(name, 'Ama Serwaa')
    await userEvent.click(screen.getByRole('link', { name: 'Leave' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Keep editing' }))
    expect(name).toHaveValue('Ama Serwaa')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Profile updated')).toBeVisible()
    await userEvent.click(screen.getByRole('link', { name: 'Leave' }))
    expect(await screen.findByText('Another page')).toBeVisible()
    expect(router.state.location.pathname).toBe('/other')
  })
  it('leave the area of an official to the administrator', () => {
    show(account, { user: { ...USER, role: 'mp', constituency: 'Bantama' } })
    expect(screen.queryByLabelText('Region')).toBeNull()
    expect(screen.getByText('Bantama')).toBeVisible()
  })
  it('save a switch at once and say so', async () => {
    const fetchMock = serve({ 'PATCH /me/preferences': ok({ ...USER, preferences: { ...USER.preferences, notificationsEnabled: !USER.preferences.notificationsEnabled } }) })
    show(<NotificationSettingsPage />)
    const button = screen.getByRole('switch', { name: /^Notifications/ })
    const before = USER.preferences.notificationsEnabled
    await userEvent.click(button)
    expect(await screen.findByText('Saved')).toBeVisible()
    await waitFor(() => expect((button as HTMLInputElement).checked).toBe(!before))
    expect(sent(fetchMock)).toEqual({ notificationsEnabled: !before })
  })
})
