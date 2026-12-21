import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { useIssues } from '@/features/issues/api'
import { IssueCard } from '@/features/issues/IssueCard'
import { IssuesPage } from '@/features/issues/IssuesPage'
import { ResponsibleOfficials } from '@/features/issues/ResponsibleOfficials'
import { fail, ISSUE, ok, serve, show, USER } from './helpers'

const META = { total: 1, page: 1, limit: 20, pages: 1 }
const urls = (fetchMock: ReturnType<typeof serve>) => fetchMock.mock.calls.map(([url]) => url)

function List() {
  return useIssues({}).data?.items.map((i) => <IssueCard key={i.id} issue={i} />) ?? 'Loading'
}

describe('voting', () => {
  it('counts at once and goes back when the server refuses', async () => {
    let refuse: (r: Response) => void = () => undefined
    serve({ 'GET /issues': ok([ISSUE], META), 'POST /issues/i1/vote': () => new Promise((done) => (refuse = done)) })
    show(<List />)
    await userEvent.click(await screen.findByRole('button', { name: /4 upvotes/ }))
    expect(await screen.findByRole('button', { name: /5 upvotes/ })).toHaveAttribute('aria-pressed', 'true')
    refuse(new Response(JSON.stringify({ success: false, error: { code: 'X', message: 'Not possible' } }), { status: 403 }))
    expect(await screen.findByRole('button', { name: /4 upvotes/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('alert')).toHaveTextContent('Not possible')
  })
  it('takes the count of the server', async () => {
    serve({ 'GET /issues': ok([ISSUE], META), 'POST /issues/i1/vote': ok({ hasUpvoted: true, upvotes: 9 }) })
    show(<List />)
    await userEvent.click(await screen.findByRole('button', { name: /4 upvotes/ }))
    expect(await screen.findByRole('button', { name: /9 upvotes/ })).toBeVisible()
  })
})

describe('issue list', () => {
  it('starts with my own issues; "Submitted" also holds acknowledged ones, as in the original app', async () => {
    const fetchMock = serve({ 'GET /issues': ok([ISSUE], META) })
    const router = show(<IssuesPage />)
    expect(await screen.findByRole('link', { name: ISSUE.title })).toHaveAttribute('href', '/issues/i1')
    await userEvent.click(screen.getByRole('button', { name: 'Submitted' }))
    await waitFor(() => expect(urls(fetchMock)).toContain('/api/v1/issues?scope=mine&status=submitted%2Cacknowledged&page=1'))
    expect(router.state.location.search).toBe('?status=submitted%2Cacknowledged')
    expect(screen.queryByRole('button', { name: 'In My Area' })).toBeNull()
  })
  it('searches once typing stops', async () => {
    const fetchMock = serve({ 'GET /issues': ok([], { ...META, total: 0, pages: 0 }) })
    show(<IssuesPage />)
    await userEvent.type(screen.getByRole('searchbox'), 'bridge')
    expect(await screen.findByText('Try another search or fewer filters.')).toBeVisible()
    expect(urls(fetchMock)).toEqual(['/api/v1/issues?scope=mine&page=1', '/api/v1/issues?scope=mine&q=bridge&page=1'])
  })
  it('offers to try again after a failure', async () => {
    serve({ 'GET /issues': fail(400, 'BAD', 'Broken') })
    show(<IssuesPage />)
    expect(await screen.findByText('Broken')).toBeVisible()
    serve({ 'GET /issues': ok([ISSUE], META) })
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText(ISSUE.title)).toBeVisible()
  })
})

describe('dashboard', () => {
  const answers = {
    'GET /issues': ok([ISSUE], META),
    'GET /issues/stats': ok({ total: 8, submitted: 1, acknowledged: 1, inProgress: 3, resolved: 3, resolutionRate: '37.5', categories: {} }),
  }
  it('greets and shows the figures', async () => {
    serve(answers)
    show(<DashboardPage />)
    expect(screen.getByRole('heading', { name: 'Good day, Ama' })).toBeVisible()
    expect(await screen.findByText('37.5%')).toBeVisible()
    expect(screen.getByRole('link', { name: /In Progress\s*3/ })).toHaveAttribute('href', '/issues?scope=all&status=in_progress')
  })
  it('limits assembly officials to their district and says when they wait for approval', async () => {
    const fetchMock = serve(answers)
    show(<DashboardPage />, { user: { ...USER, role: 'local_assembly', district: 'Kumasi Metropolitan' } })
    await waitFor(() => expect(urls(fetchMock)).toContain('/api/v1/issues?district=Kumasi+Metropolitan&page=1&limit=10'))
    expect(screen.getByText(/waiting for approval/)).toBeVisible()
  })
})

it('names the officials responsible for a place and category', () => {
  show(<ResponsibleOfficials region="Ashanti Region" constituency="Bantama" category="roads" />)
  for (const title of ['Regional Minister', 'Sector Minister', 'Local Government Office', 'Member of Parliament']) {
    expect(screen.getByText(title)).toBeVisible()
  }
  expect(screen.getByText('Bantama Constituency')).toBeVisible()
})
