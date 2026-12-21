import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { AgencyReportDto, UserDto } from '@civiclens/shared'
import { navigationFor } from '@/app/navigation'
import { AgencyReportForm } from '@/features/agency/AgencyReportForm'
import { ConfidentialReport } from '@/features/agency/ConfidentialReport'
import { EvidencePicker } from '@/features/agency/EvidencePicker'
import { ReportChooserPage } from '@/features/agency/ReportChooserPage'
import { ok, serve, show, USER } from './helpers'

const OFFICER: UserDto = { ...USER, id: 'o1', role: 'police_officer', officialApproved: true, displayName: 'Kofi Asare' }
const ADMIN: UserDto = { ...USER, id: 'a1', role: 'admin', officialApproved: true }
const REPORT: AgencyReportDto = {
  id: 'r1', trackingCode: 'POL-2026-000001', agency: 'police', category: 'theft_robbery', categoryLabel: 'Theft and robbery',
  status: 'under_review', isAnonymous: true, region: 'Greater Accra Region', placeName: null, evidenceCount: 1,
  incidentAt: '2026-06-14T18:30:00Z', escalatedAt: null, createdAt: '2026-06-14T19:00:00Z', updatedAt: '2026-06-15T09:00:00Z',
  viewer: 'reporter', description: 'My phone was snatched at the bus stop.', latitude: null, longitude: null, address: null,
  place: null, reporter: null, canReveal: false, canEscalate: false, nextStatuses: [],
  evidence: [{ id: 'e1', kind: 'photo', mimeType: 'image/jpeg', size: 1000, url: '/api/v1/agency-reports/r1/evidence/e1' }],
  messages: [
    { id: 'm1', from: 'Ghana Police Service', mine: false, body: 'Can you describe the motorbike?', createdAt: '2026-06-15T09:00:00Z' },
  ],
  timeline: [
    { id: 't1', kind: 'submitted', status: 'submitted', note: null, createdAt: '2026-06-14T19:00:00Z' },
    { id: 't2', kind: 'status_changed', status: 'under_review', note: 'Assigned to CID.', createdAt: '2026-06-15T09:00:00Z' },
  ],
}
const file = (name: string, type: string, bytes = 10) => new File([new Uint8Array(bytes)], name, { type })
const sentForm = (fetchMock: ReturnType<typeof serve>) =>
  fetchMock.mock.calls.map(([, init]) => init?.body).find((b): b is FormData => b instanceof FormData)!

describe('choosing where a report goes', () => {
  it('offers local issues and both agencies, with the police emergency numbers', () => {
    show(<ReportChooserPage />)
    expect(screen.getByRole('link', { name: /Local issue/ })).toHaveAttribute('href', '/report/local')
    expect(screen.getByRole('link', { name: /Ghana Police Service/ })).toHaveAttribute('href', '/report/police')
    expect(screen.getByRole('link', { name: /Ghana Immigration Service/ })).toHaveAttribute('href', '/report/immigration')
    expect(screen.getByRole('link', { name: /Call 191/ })).toHaveAttribute('href', 'tel:191')
    expect(screen.getByRole('link', { name: /Call 18555/ })).toHaveAttribute('href', 'tel:18555')
  })
})

describe('the confidential report form', () => {
  it('asks for what is missing before the review', async () => {
    serve({ 'GET /agency-reports/places': ok([]) })
    show(<AgencyReportForm agency="police" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Review report' }))
    expect(await screen.findByText('Please select a category')).toBeVisible()
    expect(screen.getByText('Please describe what happened')).toBeVisible()
    expect(screen.getByText('Please enter when it happened')).toBeVisible()
    expect(screen.getByText(/specific incident/, { selector: '[role=alert]' })).toBeVisible()
  })

  it('reviews, submits anonymously by default and shows the tracking number', async () => {
    const fetchMock = serve({
      'GET /agency-reports/places': ok([]),
      'POST /agency-reports': ok({ ...REPORT, status: 'submitted' }),
    })
    const router = show(<AgencyReportForm agency="police" />)
    await userEvent.selectOptions(await screen.findByLabelText('Category *'), 'theft_robbery')
    await userEvent.type(screen.getByLabelText('What happened? *'), 'My phone was snatched at the Kaneshie bus stop by two men.')
    await userEvent.type(screen.getByLabelText('When did it happen? *'), '2026-06-14T18:30')
    await userEvent.click(screen.getByRole('checkbox', { name: /specific incident/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Review report' }))

    const review = await screen.findByRole('region', { name: 'Review your report' })
    expect(within(review).getByText('Theft and robbery')).toBeVisible()
    expect(within(review).getByText(/Anonymous/)).toBeVisible()
    await userEvent.click(within(review).getByRole('button', { name: 'Submit report' }))

    expect(await screen.findByText('POL-2026-000001')).toBeVisible()
    const form = sentForm(fetchMock)
    expect(form.get('agency')).toBe('police')
    expect(form.get('isAnonymous')).toBe('true')
    expect(form.get('incidentAt')).toMatch(/^2026-06-14T\d\d:30:00\.000Z$/)
    expect(form.has('latitude')).toBe(false)
    await userEvent.click(screen.getByRole('link', { name: 'Track this report' }))
    expect(router.state.location.pathname).toBe('/confidential-reports/r1')
  })

  it('offers the stations an administrator has listed', async () => {
    serve({
      'GET /agency-reports/places': ok([
        { id: 'p1', agency: 'police', kind: 'police_station', name: 'Kaneshie District Police', region: 'Greater Accra Region', address: null, active: true },
      ]),
    })
    show(<AgencyReportForm agency="police" />)
    expect(await screen.findByRole('option', { name: /Kaneshie District Police/ })).toBeInTheDocument()
  })
})

describe('evidence', () => {
  it('refuses a third video, files that are too large and unknown types', async () => {
    let files: File[] = [file('a.mp4', 'video/mp4'), file('b.mp4', 'video/mp4')]
    show(<EvidencePicker files={files} onChange={(next) => (files = next)} />)
    const input = screen.getByLabelText('Add evidence files')
    await userEvent.upload(input, [file('c.mp4', 'video/mp4'), file('big.pdf', 'application/pdf', 11 * 1024 * 1024)], { applyAccept: false })
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/up to 2 videos/)
    expect(alert).toHaveTextContent(/big\.pdf.*10 MB/)
    expect(files).toHaveLength(2)
    await userEvent.upload(input, [file('statement.pdf', 'application/pdf')], { applyAccept: false })
    expect(files.map((f) => f.name)).toEqual(['a.mp4', 'b.mp4', 'statement.pdf'])
  })
})

describe('a confidential report', () => {
  it('shows the reporter progress, messages and no handling controls', async () => {
    serve({ 'GET /agency-reports/r1': ok(REPORT) })
    show(<ConfidentialReport id="r1" />)
    expect(await screen.findByRole('heading', { name: 'POL-2026-000001' })).toBeVisible()
    expect(screen.getByText('Assigned to CID.')).toBeVisible()
    expect(screen.getByText('Ghana Police Service')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Evidence photo 1' })).toHaveAttribute('src', '/api/v1/agency-reports/r1/evidence/e1')
    expect(screen.queryByLabelText('New status')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Escalate report' })).toBeNull()
  })

  it('lets a reporter escalate when it is allowed', async () => {
    const fetchMock = serve({
      'GET /agency-reports/r1': ok({ ...REPORT, canEscalate: true }),
      'POST /agency-reports/r1/escalate': ok({ ...REPORT, escalatedAt: '2026-06-22T10:00:00Z' }),
    })
    show(<ConfidentialReport id="r1" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Escalate report' }))
    await userEvent.click(screen.getAllByRole('button', { name: 'Escalate' }).at(-1)!)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/escalate'), expect.objectContaining({ method: 'POST' })))
  })

  it('keeps an anonymous reporter hidden from officers and offers the next statuses', async () => {
    const fetchMock = serve({
      'GET /agency-reports/r1': ok({ ...REPORT, viewer: 'handler', nextStatuses: ['investigating', 'resolved', 'closed'] }),
      'PATCH /agency-reports/r1/status': ok({ ...REPORT, viewer: 'handler', status: 'investigating' }),
    })
    show(<ConfidentialReport id="r1" />, { user: OFFICER })
    expect(await screen.findByText(/identity is hidden/)).toBeVisible()
    const select = screen.getByLabelText('New status')
    expect(within(select).getAllByRole('option').map((o) => o.textContent)).toEqual(['Choose a status', 'Investigating', 'Resolved', 'Closed'])
    expect(screen.queryByRole('button', { name: 'Reveal reporter' })).toBeNull()
    await userEvent.selectOptions(select, 'investigating')
    await userEvent.click(screen.getByRole('button', { name: 'Update status' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/status'), expect.objectContaining({ method: 'PATCH' })))
  })

  it('lets an administrator reveal a reporter only with a reason', async () => {
    const fetchMock = serve({
      'GET /agency-reports/r1': ok({ ...REPORT, viewer: 'handler', canReveal: true }),
      'POST /agency-reports/r1/reveal': ok({ name: 'Ama Boateng', email: 'ama@example.com', phoneNumber: null }),
    })
    show(<ConfidentialReport id="r1" />, { user: ADMIN })
    await userEvent.click(await screen.findByRole('button', { name: 'Reveal reporter' }))
    await userEvent.type(screen.getByLabelText('Legal reason *'), 'Court order 2026/115 from the Accra High Court.')
    await userEvent.click(screen.getByRole('button', { name: 'Reveal and record' }))
    expect(await screen.findByText('Ama Boateng')).toBeVisible()
    const body = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/reveal'))?.[1]?.body
    expect(JSON.parse(String(body))).toEqual({ reason: 'Court order 2026/115 from the Accra High Court.' })
  })
})

describe('navigation', () => {
  const labels = (user: UserDto) => navigationFor(user).flatMap((g) => g.items.map((i) => i.label))
  it('shows the report queue to approved officers and administrators only', () => {
    expect(labels(OFFICER)).toContain('Agency Reports')
    expect(labels(ADMIN)).toEqual(expect.arrayContaining(['Agency Reports', 'Stations & Offices']))
    expect(labels(USER)).not.toContain('Agency Reports')
    expect(labels({ ...OFFICER, officialApproved: false })).not.toContain('Agency Reports')
    expect(labels(OFFICER)).not.toContain('Analytics')
    expect(labels(USER)).toContain('Confidential Reports')
  })
})
