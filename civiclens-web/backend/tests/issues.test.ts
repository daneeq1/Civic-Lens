import { readdir } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { canManageIssue } from '@civiclens/shared'
import { prisma } from '../src/database/prisma'
import type { Prisma } from '../src/generated/prisma/client'
import { ISSUE, admin, browser, createUser, photo, report, resetDatabase, signedIn } from './helpers'
import { scopeWhere } from '../src/modules/issues/issues.repository'

beforeEach(resetDatabase)
const mp = { role: 'mp', officialApproved: true, constituency: 'Bantama', region: 'Ashanti Region' } as const

describe('reporting', () => {
  it('routes, numbers and scores a report', async () => {
    const a = await signedIn()
    const first = await report(a, { description: 'Dangerous pothole, there was an accident here.' })
    const year = new Date().getUTCFullYear()
    expect(first).toMatchObject({
      trackingCode: `ISS-${year}-000001`, status: 'submitted', department: 'roads', priority: 'critical', reporterName: 'Ama Boateng',
    })
    expect((await report(a)).trackingCode).toBe(`ISS-${year}-000002`)
    // two reports at 10 points, and the "first report" badge worth 10
    expect((await a.get('/civic/progress')).body.data.points).toBe(30)
  })

  it('gives unique numbers to simultaneous reports', async () => {
    const a = await signedIn()
    const codes = (await Promise.all(Array.from({ length: 8 }, () => report(a)))).map((i) => i.trackingCode)
    expect(new Set(codes).size).toBe(8)
  })

  it('shrinks photos, removes their metadata and only shows them to members', async () => {
    const a = await signedIn()
    const req = a.post('/issues')
    for (const [k, v] of Object.entries(ISSUE)) void req.field(k, String(v))
    const res = await req.attach('images', await photo(), { filename: '../../evil.jpg', contentType: 'image/jpeg' })
    expect(res.status).toBe(201)
    const [url] = res.body.data.imageUrls as string[]
    expect(url).toMatch(/^\/uploads\/issue-[0-9a-f-]+\.jpg$/)
    const image = await a.agent.get(url!).buffer(true)
    expect(await sharp(image.body as Buffer).metadata()).toMatchObject({ width: 1620, height: 1080, format: 'jpeg' })
    expect((image.body as Buffer).includes('secret-metadata')).toBe(false)
    expect((await browser().agent.get(url!)).status).toBe(401)

    const before = (await readdir('.test-uploads')).length
    expect((await a.delete(`/issues/${res.body.data.id}`)).status).toBe(200)
    expect((await readdir('.test-uploads')).length).toBe(before - 1)
  })

  it('refuses files that are not photos, too many photos and bad fields', async () => {
    const a = await signedIn()
    const send = (count: number, data: Buffer, contentType: string) => {
      const req = a.post('/issues')
      for (const [k, v] of Object.entries(ISSUE)) void req.field(k, String(v))
      for (let i = 0; i < count; i++) void req.attach('images', data, { filename: `${i}.jpg`, contentType })
      return req
    }
    expect((await send(1, Buffer.from('<script>'), 'image/jpeg')).status).toBe(400)
    expect((await send(1, Buffer.from('<svg/>'), 'image/svg+xml')).status).toBe(400)
    expect((await send(6, await photo(), 'image/jpeg')).body.error.message).toMatch(/up to 5/)
    const bad = await a.post('/issues', { ...ISSUE, title: 'Short', constituency: 'Yendi' })
    expect(bad.status).toBe(400)
    expect(await prisma.issue.count()).toBe(0)
  })

  it('hides the reporter of an anonymous issue everywhere', async () => {
    const a = await signedIn({ displayName: 'Hidden Person' })
    const b = await signedIn()
    const { id } = await report(a, { isAnonymous: true })
    await a.post(`/issues/${id}/comments`, { content: 'More details from me' })
    for (const path of [`/issues/${id}`, '/issues', '/issues/trending', `/issues/${id}/comments`, '/open-data/issues']) {
      const text = JSON.stringify((await b.get(path)).body)
      expect(text).not.toContain('Hidden Person')
      expect(text).not.toContain(a.user.id)
    }
    expect((await a.get(`/issues/${id}`)).body.data.reporterId).toBe(a.user.id)
  })

  it('also hides an official who reports anonymously in their own area, even from administrators', async () => {
    const official = await signedIn({ ...mp, displayName: 'Hidden Official' })
    const boss = await admin()
    const { id, trackingCode } = await report(official, { isAnonymous: true })
    await official.post(`/issues/${id}/comments`, { content: 'I know more about this' })
    const [comment] = (await boss.get(`/issues/${id}/comments`)).body.data
    expect(comment).toMatchObject({ userName: 'Anonymous (reporter)', userId: '', isOfficial: false })
    await official.delete(`/issues/${id}`)
    const log = (await boss.get('/admin/audit-logs')).body.data as { description: string; userId: string | null; ipAddress: string | null }[]
    const entries = log.filter((e) => e.description.includes(trackingCode))
    expect(entries).toHaveLength(3)
    expect(entries.every((e) => e.userId === null && e.ipAddress === null)).toBe(true)
  })
})

describe('finding issues', () => {
  it('filters, searches, sorts and pages', async () => {
    const a = await signedIn()
    const b = await signedIn()
    const pothole = await report(a)
    await report(b, { title: 'Broken street light', description: 'Dark for three weeks at the market.', category: 'Utilities', region: 'Northern Region', constituency: 'Yendi', latitude: 9.4, longitude: 0 })
    await b.post(`/issues/${pothole.id}/vote`)
    const titles = async (query: string) =>
      (await a.get(`/issues?${query}`)).body.data.map((i: { title: string }) => i.title)
    expect(await titles('')).toEqual(['Broken street light', 'Pothole on Ring Road'])
    expect(await titles('category=Utilities')).toEqual(['Broken street light'])
    expect(await titles('region=Ashanti')).toEqual(['Pothole on Ring Road'])
    expect(await titles('status=resolved')).toEqual([])
    expect(await titles('status=resolved,submitted')).toEqual(await titles(''))
    expect((await a.get('/issues?status=resolved,unknown')).status).toBe(400)
    expect(await titles('q=HOSPITAL')).toEqual(['Pothole on Ring Road'])
    expect(await titles(`q=${pothole.trackingCode}`)).toEqual(['Pothole on Ring Road'])
    expect(await titles('q=%25')).toEqual([])
    expect(await titles('scope=mine')).toEqual(['Pothole on Ring Road'])
    expect(await titles('sort=most_upvoted')).toEqual(['Pothole on Ring Road', 'Broken street light'])
    expect((await a.get('/issues?limit=1&page=2')).body.meta).toEqual({ total: 2, page: 2, limit: 1, pages: 2 })
    expect((await a.get('/issues?limit=1000')).status).toBe(400)
    expect((await a.get('/issues/map')).body.data).toHaveLength(2)
    expect((await a.get('/issues/not-an-id')).status).toBe(404)
  })

  it('computes statistics', async () => {
    const a = await signedIn()
    const ids = [await report(a), await report(a), await report(a)]
    await prisma.issue.update({ where: { id: ids[0]!.id }, data: { status: 'resolved' } })
    expect((await a.get('/issues/stats')).body.data).toMatchObject({
      total: 3, resolved: 1, submitted: 2, resolutionRate: '33.3', categories: { roads: 3 },
    })
  })
})

describe('votes', () => {
  it('toggles, and pays points only once', async () => {
    const [a, b] = [await signedIn(), await signedIn()]
    const { id } = await report(a)
    const vote = async () => (await b.post(`/issues/${id}/vote`)).body.data
    expect(await vote()).toEqual({ hasUpvoted: true, upvotes: 1 })
    expect(await vote()).toEqual({ hasUpvoted: false, upvotes: 0 })
    expect(await vote()).toEqual({ hasUpvoted: true, upvotes: 1 })
    expect((await b.get('/civic/progress')).body.data.points).toBe(2)
  })

  it('stays consistent when one person clicks many times at once', async () => {
    const [a, b] = [await signedIn(), await signedIn()]
    const { id } = await report(a)
    const results = await Promise.all(Array.from({ length: 6 }, () => b.post(`/issues/${id}/vote`)))
    expect(results.every((r) => r.status === 200)).toBe(true)
    expect(await prisma.vote.count()).toBe(0)
  })

  it('gives the reporter the "helpful" badge after ten votes', async () => {
    const a = await signedIn()
    const { id } = await report(a)
    const voters = await Promise.all(Array.from({ length: 9 }, () => createUser()))
    await prisma.vote.createMany({ data: voters.map((v) => ({ issueId: id, userId: v.id })) })
    await (await signedIn()).post(`/issues/${id}/vote`)
    const { badges } = (await a.get('/civic/progress')).body.data
    expect(badges.map((x: { code: string }) => x.code)).toContain('helpful')
  })
})

describe('officials', () => {
  it('change the status in their own area and tell the reporter', async () => {
    const a = await signedIn()
    const { id } = await report(a)
    const official = await signedIn(mp)
    const res = await official.patch(`/issues/${id}/status`, { status: 'resolved', resolutionNotes: 'Filled the hole' })
    expect(res.body.data).toMatchObject({ status: 'resolved', resolutionNotes: 'Filled the hole', canManage: true })
    expect(res.body.data.resolvedAt).toBeTruthy()
    expect(res.body.data.history[0]).toMatchObject({ action: 'status_changed' })
    const reopened = await official.patch(`/issues/${id}/status`, { status: 'in_progress' })
    expect(reopened.body.data.resolvedAt).toBeNull()
    expect((await a.get('/notifications/unread-count')).body.data.count).toBe(2)
  })

  it.each([
    ['a citizen', {}],
    ['an unapproved MP', { ...mp, officialApproved: false }],
    ['an MP of another constituency', { ...mp, constituency: 'Yendi' }],
    ['an approved NGO', { role: 'ngo', officialApproved: true }],
  ] as const)('%s cannot change an issue', async (_who, data) => {
    const { id } = await report(await signedIn())
    const other = await signedIn(data)
    const update = { agencyName: 'Works', status: 'received', message: 'We are on it' }
    expect((await other.patch(`/issues/${id}/status`, { status: 'resolved' })).status).toBe(403)
    expect((await other.post(`/issues/${id}/agency-updates`, update)).status).toBe(403)
    expect((await other.delete(`/issues/${id}`)).status).toBe(403)
    const comment = await other.post(`/issues/${id}/comments`, { content: 'Hello there' })
    expect(comment.body.data.isOfficial).toBe(false)
  })

  it('can empty optional fields, while missing ones stay as they are', async () => {
    const { id } = await report(await signedIn())
    const official = await signedIn(mp)
    const path = `/issues/${id}/status`
    await official.patch(path, { status: 'resolved', assignedTo: 'Team 2', resolutionNotes: 'Filled' })
    const kept = await official.patch(path, { status: 'in_progress' })
    expect(kept.body.data).toMatchObject({ assignedTo: 'Team 2', resolutionNotes: 'Filled' })
    const cleared = await official.patch(path, { status: 'in_progress', assignedTo: '', resolutionNotes: null })
    expect(cleared.body.data).toMatchObject({ assignedTo: null, resolutionNotes: null })
  })

  it('have the same scope in lists as in permission checks', async () => {
    const a = await signedIn()
    const places = [
      ['Ashanti Region', 'Bantama', 'Kumasi Metropolitan'],
      ['Ashanti Region', 'Bantama', undefined],
      ['Northern Region', 'Yendi', 'Yendi Municipal'],
    ] as const
    for (const category of ['roads', 'sanitation', 'other']) {
      for (const [region, constituency, district] of places) {
        const spot = region === 'Northern Region' ? { latitude: 9.4, longitude: 0 } : {}
        await report(a, { category, region, constituency, district, ...spot })
      }
    }
    const people: Partial<Prisma.UserUncheckedCreateInput>[] = [
      { role: 'admin' }, { role: 'official' }, { role: 'ngo' }, { role: 'citizen' }, mp, { role: 'mp' },
      { role: 'regional_minister', region: 'Ashanti' }, { role: 'regional_minister' },
      { role: 'cabinet_minister', issueCategories: ['Roads', 'Other'] }, { role: 'cabinet_minister' },
      { role: 'local_assembly', district: 'Kumasi Metro' }, { role: 'local_assembly', district: 'Yendi', region: 'Volta Region' },
      { role: 'local_assembly', district: 'Bantama Assembly', region: 'Ashanti Region' }, { role: 'local_assembly' },
    ]
    const issues = await prisma.issue.findMany()
    for (const person of people) {
      const user = await createUser({ officialApproved: true, ...person })
      const listed = await prisma.issue.findMany({ where: scopeWhere(user), select: { id: true } })
      const allowed = issues.filter((i) => canManageIssue(user, i)).map((i) => i.id)
      expect([JSON.stringify(person), listed.map((i) => i.id).sort()]).toEqual([JSON.stringify(person), allowed.sort()])
    }
  })

  it('publish, correct and remove progress updates', async () => {
    const { id } = await report(await signedIn())
    const official = await signedIn(mp)
    const input = { agencyName: 'Urban Roads', status: 'in_progress', message: 'Crew on site', completion: 0.4, estimatedCompletionDate: '2026-12-31', contactEmail: '' }
    const created = await official.post(`/issues/${id}/agency-updates`, input)
    expect(created.status).toBe(201)
    expect(created.body.data).toMatchObject({ completion: 0.4, estimatedCompletionDate: '2026-12-31', contactEmail: null })
    const path = `/issues/${id}/agency-updates/${created.body.data.id}`
    expect((await (await signedIn(mp)).patch(path, { message: 'Not mine' })).status).toBe(403)
    expect((await official.patch(path, { completion: 1, status: 'completed' })).body.data.completion).toBe(1)
    const cleared = await official.patch(path, { estimatedCompletionDate: '', contactPhone: null })
    expect(cleared.body.data).toMatchObject({ estimatedCompletionDate: null, contactPhone: null, agencyName: 'Urban Roads' })
    expect((await official.post(`/issues/${id}/agency-updates`, { ...input, completion: 40 })).status).toBe(400)
    expect((await official.delete(path)).status).toBe(200)
  })
})

describe('comments', () => {
  it('mark responsible officials, and can only be changed by their author', async () => {
    const a = await signedIn()
    const { id } = await report(a)
    const official = await signedIn(mp)
    const { data } = (await official.post(`/issues/${id}/comments`, { content: 'We are aware' })).body
    expect(data.isOfficial).toBe(true)
    const path = `/issues/${id}/comments/${data.id}`
    expect((await a.patch(path, { content: 'changed' })).status).toBe(403)
    expect((await a.delete(path)).status).toBe(403)
    expect((await official.patch(path, { content: 'Fixed soon' })).body.data.isEdited).toBe(true)
    expect((await (await admin()).delete(path)).status).toBe(200)
    expect((await a.post(`/issues/${id}/comments`, { content: '   ' })).status).toBe(400)
  })
})

describe('deleting', () => {
  it('is possible for the reporter until work starts, then only for administrators', async () => {
    const a = await signedIn()
    const { id } = await report(a)
    expect((await (await signedIn()).delete(`/issues/${id}`)).status).toBe(403)
    await (await signedIn(mp)).patch(`/issues/${id}/status`, { status: 'acknowledged' })
    expect((await a.delete(`/issues/${id}`)).status).toBe(403)
    expect((await (await admin()).delete(`/issues/${id}`)).status).toBe(200)
  })
})
