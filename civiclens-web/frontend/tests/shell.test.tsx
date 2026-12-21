import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { UserDto } from '@civiclens/shared'
import { crumbsFor, navigationFor } from '@/app/navigation'
import { routes } from '@/app/router'
import { Page } from '@/components/ui/Layout'
import { MainLayout } from '@/layouts/MainLayout'
import { useDisplay } from '@/store/display'
import { fail, ISSUE, ok, serve, show, USER } from './helpers'

const ADMIN: UserDto = { ...USER, role: 'admin', officialApproved: true }
const paths = (user: UserDto) => navigationFor(user).flatMap((g) => g.items.map((i) => i.to))
const META = { total: 1, page: 1, limit: 5, pages: 1 }
const app = (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="*" element={<Page title="Some page">Content</Page>} />
    </Route>
  </Routes>
)
const answers = { 'GET /notifications/unread-count': ok({ count: 3 }), 'GET /issues': ok([ISSUE], META), 'GET /forums': ok([], { ...META, total: 0, pages: 0 }) }

describe('navigation', () => {
  it('shows only what a role may open', () => {
    expect(paths(USER).some((p) => p.startsWith('/admin') || p === '/analytics')).toBe(false)
    expect(paths({ ...USER, role: 'mp' })).not.toContain('/analytics')
    expect(paths({ ...USER, role: 'mp', officialApproved: true })).toContain('/analytics')
    expect(paths(ADMIN)).toEqual(expect.arrayContaining(['/admin', '/admin/users', '/admin/audit', '/analytics']))
  })
  it('leads only to pages that exist, and names each of them at the top', () => {
    const all = (list: typeof routes): string[] => list.flatMap((r) => [...(r.path ? [r.path] : []), ...all((r.children ?? []) as typeof routes)])
    const known = all(routes).map((p) => (p.startsWith('/') ? p : `/${p}`))
    for (const path of paths(ADMIN)) expect(known).toContain(path)
    const inShell = known.filter((p) => !/welcome|login|register|reset|onboarding|\*/.test(p))
    for (const path of inShell.map((p) => p.replace(':id', 'x'))) expect(crumbsFor(path), path).not.toEqual([])
  })
})

describe('app shell', () => {
  it('tells about unread notifications and marks the current page', async () => {
    serve(answers)
    show(app, { path: '/issues' })
    expect(await screen.findByRole('link', { name: 'Notifications, 3 unread' })).toBeVisible()
    const main = screen.getAllByRole('navigation', { name: 'Main navigation' })[0]!
    expect(within(main).getByRole('link', { name: 'Issues' })).toHaveAttribute('aria-current', 'page')
  })
  it('remembers the narrow sidebar, whose links keep their names', async () => {
    serve(answers)
    show(app)
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByRole('link', { name: 'Issue Map' }).length).toBeGreaterThan(0)
    expect(JSON.parse(localStorage.getItem('civiclens.display')!)).toMatchObject({ narrowSidebar: true })
  })
  it('opens the whole menu on phones and closes it with a choice', async () => {
    serve(answers)
    const router = show(app)
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', { name: 'Civic Hub' }))
    expect(router.state.location.pathname).toBe('/civic')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('changes the theme and asks before signing out', async () => {
    serve(answers)
    show(app)
    await userEvent.click(screen.getByRole('button', { name: 'Account' }))
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Dark' }))
    expect(useDisplay.getState().theme).toBe('dark')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sign Out' }))
    expect(screen.getByRole('dialog', { name: 'Sign Out' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })
})

describe('search', () => {
  const open = async (user = USER) => {
    const router = show(app, { user })
    await userEvent.keyboard('{Control>}k{/Control}')
    return { router, box: screen.getByRole('combobox') }
  }
  it('never offers a page without permission', async () => {
    serve({ ...answers, 'GET /issues': ok([], META) })
    const { box } = await open()
    await userEvent.type(box, 'audit')
    expect(await screen.findByText('Nothing found for “audit”.')).toBeVisible()
    expect(screen.queryByRole('option', { name: /Audit Log/ })).toBeNull()
  })
  it('finds pages by related words and opens them with the keyboard', async () => {
    serve({ ...answers, 'GET /issues': ok([], META) })
    const { box, router } = await open(ADMIN)
    await userEvent.type(box, 'suspend')
    expect(screen.getByRole('option', { name: /Users/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/admin/users')
  })
  it('puts pages with the word in their name before those it only describes', async () => {
    serve({ ...answers, 'GET /issues': ok([], META) })
    const { box } = await open()
    await userEvent.type(box, 'set')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Settings', 'Open Data Portal'])
  })
  it('never opens a result of the words before', async () => {
    serve(answers)
    const { box, router } = await open()
    await userEvent.type(box, 'pothole')
    expect(await screen.findByRole('option', { name: /Deep pothole/ })).toBeVisible()
    await userEvent.type(box, 'x{Enter}')
    expect(screen.queryByRole('option', { name: /Deep pothole/ })).toBeNull()
    expect(router.state.location.pathname).toBe('/')
  })
  it('finds issues', async () => {
    serve(answers)
    const { box, router } = await open()
    await userEvent.type(box, 'pothole')
    await userEvent.click(await screen.findByRole('option', { name: /Deep pothole/ }))
    expect(router.state.location.pathname).toBe('/issues/i1')
  })
  it('says when the server could not be asked', async () => {
    serve({ ...answers, 'GET /issues': fail(400, 'BAD', 'x') })
    const { box } = await open()
    await userEvent.type(box, 'pothole')
    await waitFor(() => expect(screen.getByText(/could not be searched/)).toBeVisible())
  })
})
