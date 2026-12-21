import { useMutation } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { createMemoryRouter, Link, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { queryClient } from '@/app/queryClient'
import { Button } from '@/components/ui/Button'
import { Page } from '@/components/ui/Layout'
import { Confirm, Modal } from '@/components/ui/Modal'
import { SearchField } from '@/components/ui/SearchField'
import { useLogin } from '@/features/auth/api'
import { ForgotPassword } from '@/features/auth/ForgotPassword'
import { VoteButton } from '@/features/issues/IssueCard'
import { LocationPicker } from '@/features/issues/LocationPicker'
import { useFilters } from '@/hooks/useFilters'
import type { Point } from '@/hooks/useGeolocation'
import { api } from '@/services/api'
import { fail, ISSUE, ok, serve, show, USER } from './helpers'

const { map } = vi.hoisted(() => ({ map: { click: (() => undefined) as (event: unknown) => void } }))
// The map itself needs a real browser; here only its clicks matter.
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => children,
  Marker: () => null,
  TileLayer: () => null,
  useMap: () => ({ setView: () => undefined, getZoom: () => 7 }),
  useMapEvents: (handlers: { click: (event: unknown) => void }) => {
    map.click = handlers.click
  },
}))

describe('search box', () => {
  function Search() {
    const filters = useFilters()
    return (
      <>
        <SearchField label="Search" placeholder="" value={filters.get('q')} onSearch={(q) => filters.update({ q })} />
        <button type="button" onClick={() => filters.update({ q: null })}>Clear</button>
      </>
    )
  }
  it('keeps the focus and later letters after a pause, and follows "clear"', async () => {
    const router = show(<Search />)
    const box = screen.getByRole('searchbox')
    await userEvent.type(box, 'ro')
    await waitFor(() => expect(router.state.location.search).toBe('?q=ro'))
    expect(screen.getByRole('searchbox')).toHaveFocus()
    await userEvent.keyboard('ads')
    await waitFor(() => expect(router.state.location.search).toBe('?q=roads'))
    expect(box).toHaveValue('roads')
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    await waitFor(() => expect(box).toHaveValue(''))
    expect(router.state.location.search).toBe('')
  })
  it('does not pull a person back to the list when they open a result before the search settles', async () => {
    let open: () => void = () => undefined
    const pageLoaded = new Promise<void>((resolve) => {
      open = resolve
    })
    const router = createMemoryRouter([
      { path: '/', element: <><Search /><Link to="/report">Result</Link></> },
      // The opened page is still loading (a lazy chunk) when the search box settles.
      { path: '/report', lazy: async () => { await pageLoaded; return { Component: () => <h1>Report</h1> } } },
    ])
    render(<RouterProvider router={router} />)
    await userEvent.type(screen.getByRole('searchbox'), 'pol')
    await userEvent.click(screen.getByRole('link', { name: 'Result' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 500)))
    open()
    expect(await screen.findByRole('heading', { name: 'Report' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/report')
  })
})

it('drops what the previous person saw when somebody else signs in after an expired session', async () => {
  serve({ 'POST /auth/login': ok({ ...USER, id: 'u9' }), 'GET /notifications': fail(401, 'UNAUTHORIZED', 'Please sign in') })
  const Login = () => {
    const login = useLogin()
    return <button type="button" onClick={() => login.mutate({ email: 'b@example.com', password: 'x' })}>Sign in</button>
  }
  show(<Login />)
  queryClient.setQueryData(['admin', 'users'], ['private'])
  await queryClient.fetchQuery({ queryKey: ['notifications'], queryFn: () => api.get('/notifications'), retry: false }).catch(() => null)
  expect(queryClient.getQueryData(['session'])).toBeNull()
  expect(queryClient.getQueryData(['admin', 'users'])).toBeUndefined()
  queryClient.setQueryData(['admin', 'users'], ['private'])
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await waitFor(() => expect(queryClient.getQueryData(['session'])).toMatchObject({ id: 'u9' }))
  expect(queryClient.getQueryData(['admin', 'users'])).toBeUndefined()
})

describe('dialogs', () => {
  it('show a failed action inside, because the page behind cannot be read', async () => {
    serve({ 'DELETE /x': fail(403, 'FORBIDDEN', 'A report can no longer be withdrawn') })
    const Delete = () => {
      const remove = useMutation({ mutationFn: () => api.delete('/x') })
      return <Confirm title="Delete?" text="" action="Delete" onClose={() => undefined} onConfirm={() => remove.mutate()} />
    }
    show(<Delete />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    const message = await screen.findByRole('alert')
    expect(message).toHaveTextContent('A report can no longer be withdrawn')
    expect(screen.getByRole('dialog')).toContainElement(message)
  })
  it('start at the first field, or at the harmless choice', () => {
    show(<ForgotPassword email="" onClose={() => undefined} />)
    expect(screen.getByLabelText('Email')).toHaveFocus()
    cleanup()
    show(<Confirm danger title="Delete?" text="" action="Delete" onClose={() => undefined} onConfirm={() => undefined} />)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })
  it('stay open when text is selected and the mouse is released outside', () => {
    const close = vi.fn()
    show(<Modal title="Form" onClose={close}><textarea aria-label="Text" /></Modal>)
    const dialog = screen.getByRole('dialog')
    fireEvent.mouseDown(screen.getByLabelText('Text'))
    fireEvent.click(dialog)
    expect(close).not.toHaveBeenCalled()
    fireEvent.mouseDown(dialog)
    fireEvent.click(dialog)
    expect(close).toHaveBeenCalledOnce()
  })
})

it('keeps the place chosen by hand when the position arrives later, until asked again', async () => {
  let found: PositionCallback = () => undefined
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator) as Navigator, { geolocation: { getCurrentPosition: (f: PositionCallback) => (found = f) } }))
  const position = { coords: { latitude: 5.5, longitude: -0.2 } } as GeolocationPosition
  const picked = vi.fn()
  const Form = () => {
    const [point, setPoint] = useState<Point | null>(null)
    return <LocationPicker auto region="" point={point} onPick={(p) => { picked(p); setPoint(p) }} />
  }
  show(<Form />)
  map.click({ latlng: { lat: 9.4, lng: -0.85 } })
  expect(await screen.findByText('9.40000, -0.85000')).toBeVisible()
  found(position)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Refresh' })).not.toHaveAttribute('aria-busy'))
  expect(picked).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
  found(position)
  expect(await screen.findByText('5.50000, -0.20000')).toBeVisible()
})

it('shows the last page when the requested one no longer exists', async () => {
  const fetchMock = serve({})
  fetchMock.mockImplementation((url: string) => {
    const page = Number(/page=(\d+)/.exec(url)?.[1])
    const body = { success: true, data: page > 2 ? [] : ['a'], meta: { total: 21, page, limit: 20, pages: 2 } }
    return Promise.resolve(new Response(JSON.stringify(body)))
  })
  expect(await api.page('/notifications', { page: 9 })).toMatchObject({ items: ['a'], meta: { page: 2 } })
})

it('goes home with "Back" when there is nothing to go back to', async () => {
  const router = show(<Page back title="Issue">Content</Page>, { path: '/issues/i1' })
  await userEvent.click(screen.getByRole('button', { name: 'Back' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
})

it('goes home with "Back" after a sign-in too, and back to the page before where there is one', async () => {
  window.history.replaceState({ idx: 0 }, '')
  const router = show(<Page back title="Issue">Content</Page>, { path: '/login' })
  // The sign-in is replaced by the page that was asked for.
  await act(() => router.navigate('/issues/i1', { replace: true }))
  await userEvent.click(screen.getByRole('button', { name: 'Back' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  window.history.replaceState({ idx: 2 }, '')
  await act(() => router.navigate('/issues'))
  await act(() => router.navigate('/issues/i1'))
  await userEvent.click(screen.getByRole('button', { name: 'Back' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/issues'))
  window.history.replaceState(null, '')
})

it('keeps the focus on "Upvote" while the vote is sent, and sends it once', async () => {
  const fetchMock = serve({ 'POST /issues/i1/vote': () => new Promise(() => undefined) })
  show(<VoteButton issue={ISSUE} />)
  const button = screen.getByRole('button', { name: /Upvote/ })
  await userEvent.click(button)
  await waitFor(() => expect(button).toHaveAttribute('aria-disabled', 'true'))
  expect(button).toHaveFocus()
  await userEvent.click(button)
  expect(fetchMock).toHaveBeenCalledOnce()
})

it('keeps the focus on a busy button, and ignores further clicks', async () => {
  const submit = vi.fn((e: React.FormEvent) => e.preventDefault())
  const click = vi.fn()
  show(<form onSubmit={submit}><Button type="submit" loading onClick={click}>Save</Button></form>)
  const button = screen.getByRole('button', { name: 'Save' })
  button.focus()
  expect(button).toHaveFocus()
  await userEvent.click(button)
  expect(click).not.toHaveBeenCalled()
  expect(submit).not.toHaveBeenCalled()
})
