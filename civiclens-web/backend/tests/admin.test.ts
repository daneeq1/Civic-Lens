import { strFromU8, unzipSync } from 'fflate'
import { beforeEach, describe, expect, it } from 'vitest'
import { prisma } from '../src/database/prisma'
import { analytics } from '../src/modules/analytics/analytics.service'
import { ranges } from '../src/modules/analytics/period'
import { admin, browser, createUser, report, resetDatabase, signedIn } from './helpers'

beforeEach(resetDatabase)

describe('administration', () => {
  it('is closed to everybody else', async () => {
    const official = await signedIn({ role: 'official', officialApproved: true })
    const unapproved = await signedIn({ role: 'admin', officialApproved: false })
    for (const path of ['/admin/overview', '/admin/users', '/admin/audit-logs', '/admin/audit-logs/export', '/admin/verifications']) {
      expect((await browser().get(path)).status).toBe(401)
      expect((await official.get(path)).status).toBe(403)
      expect((await unapproved.get(path)).status).toBe(403)
    }
  })

  it('approves officials and records it', async () => {
    const boss = await admin()
    const mp = await createUser({ role: 'mp', constituency: 'Yendi', displayName: 'Em Pee' })
    await createUser()
    const pending = (await boss.get('/admin/users?pending=true')).body.data
    expect(pending.map((u: { id: string }) => u.id)).toEqual([mp.id])
    expect((await boss.patch(`/admin/users/${mp.id}`, { officialApproved: true })).body.data.officialApproved).toBe(true)
    expect((await boss.get('/admin/audit-logs?event=permissionChanged')).body.data[0].severity).toBe('critical')
    expect((await boss.get('/admin/users?q=em%20p')).body.meta.total).toBe(1)
  })

  it('protects against mistakes', async () => {
    const boss = await admin()
    const citizen = await signedIn()
    expect((await boss.patch(`/admin/users/${boss.user.id}`, { role: 'citizen' })).status).toBe(403)
    expect((await boss.patch(`/admin/users/${citizen.user.id}`, { role: 'mp' })).status).toBe(400)
    expect((await boss.patch(`/admin/users/${citizen.user.id}`, { officialApproved: true })).body.data.officialApproved).toBe(false)
    expect((await boss.patch(`/admin/users/${citizen.user.id}`, {})).status).toBe(400)
    expect((await boss.patch(`/admin/users/${citizen.user.id}`, { status: 'suspended' })).status).toBe(200)
    expect((await citizen.get('/me')).status).toBe(401)
  })

  it('disarms formulas in the exported audit log', async () => {
    const boss = await admin()
    const evil = await createUser({ displayName: '=HYPERLINK("http://evil")' })
    await prisma.auditLog.create({ data: { event: 'login', userId: evil.id, description: 'x' } })
    const res = await boss.get('/admin/audit-logs/export')
    expect(res.headers['content-type']).toContain('text/csv')
    expect(res.text).toContain(`"'=HYPERLINK(""http://evil"")"`)
  })
})

describe('analytics', () => {
  it('is limited to approved officials and organisations', async () => {
    expect((await (await signedIn()).get('/analytics')).status).toBe(403)
    expect((await (await signedIn({ role: 'ngo' })).get('/analytics')).status).toBe(403)
    expect((await (await signedIn({ role: 'ngo', officialApproved: true })).get('/analytics')).status).toBe(200)
  })

  it('compares with the same part of the previous period', () => {
    const { current, previous } = ranges('month', new Date('2026-03-10T12:00:00Z'))
    expect(current.from.toISOString()).toBe('2026-03-01T00:00:00.000Z')
    expect([previous.from.toISOString(), previous.to.toISOString()]).toEqual(['2026-02-01T00:00:00.000Z', '2026-02-10T12:00:00.000Z'])
    expect(ranges('month', new Date('2026-03-31T00:00:00Z')).previous.to.toISOString()).toBe('2026-03-01T00:00:00.000Z')
    expect(ranges('week', new Date('2026-03-12T10:00:00Z')).current.from.toISOString()).toBe('2026-03-09T00:00:00.000Z')
  })

  it('calculates from the stored issues', async () => {
    const a = await signedIn()
    const ids = []
    for (let i = 0; i < 8; i++) ids.push((await report(a, { category: i < 6 ? 'roads' : 'safety' })).id)
    const at = (id: string, createdAt: string, rest = {}) =>
      prisma.issue.update({ where: { id }, data: { createdAt: new Date(createdAt), dueAt: new Date('2026-12-31'), ...rest } })
    for (const id of ids.slice(0, 2)) await at(id, '2026-02-05T10:00:00Z')
    for (const id of ids.slice(2)) await at(id, '2026-03-03T10:00:00Z')
    await at(ids[2]!, '2026-03-03T10:00:00Z', { status: 'resolved', resolvedAt: new Date('2026-03-05T22:00:00Z') })
    await at(ids[3]!, '2026-03-03T10:00:00Z', { dueAt: new Date('2026-03-04') })

    const result = await analytics('month', new Date('2026-03-10T12:00:00Z'))
    expect(result.metrics).toEqual({
      total: { value: 6, change: 200 }, resolved: { value: 1, change: null },
      avgResolutionDays: { value: 2.5, change: null }, activeUsers: { value: 1, change: 0 },
    })
    expect(result.timeline).toHaveLength(10)
    expect(result.timeline[2]).toEqual({ date: '2026-03-03T00:00:00.000Z', reported: 6, resolved: 0 })
    expect(result.categories.find((c) => c.category === 'roads')).toMatchObject({ count: 4, percent: 67 })
    expect(result.hotspots).toEqual([{ area: 'Bantama', region: 'Ashanti Region', count: 6, trend: 'up' }])
    expect(result.departments.find((d) => d.department === 'roads')).toMatchObject({ total: 4, resolved: 1, rate: 25, avgDays: 2.5, overdue: 1 })
    expect(result.trends).toContainEqual(expect.objectContaining({ category: 'roads', direction: 'up', severity: 'High' }))
    expect(result.recommendations[0]).toMatchObject({ priority: 'High' })
  })

  it('exports CSV and a readable Excel file', async () => {
    const boss = await admin()
    const { trackingCode } = await report(await signedIn(), { title: '=1+1 in the title' })
    const csv = await boss.get('/analytics/export?report=issues')
    expect(csv.text).toContain(trackingCode)
    expect(csv.text).toContain(`'=1+1`)
    const xlsx = await boss.get('/analytics/export?format=xlsx').buffer(true).parse((res, done) => {
      const chunks: Buffer[] = []
      res.on('data', (c: Buffer) => chunks.push(c)).on('end', () => done(null, Buffer.concat(chunks)))
    })
    const files = unzipSync(new Uint8Array(xlsx.body as Buffer))
    const text = (name: string) => strFromU8(files[name]!)
    const names = [...text('xl/workbook.xml').matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1])
    expect(names).toEqual(['Summary', 'Timeline', 'Categories', 'Departments', 'Hotspots', 'Issues'])
    expect(Object.keys(files).map((f) => (f.endsWith('.xml') ? text(f) : '')).join('')).toContain(trackingCode)
  })
})
