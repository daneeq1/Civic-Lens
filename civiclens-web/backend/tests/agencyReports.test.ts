import { readdir } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { prisma } from '../src/database/prisma'
import { PASSWORD, admin, browser, photo, report, resetDatabase, signedIn, type Browser } from './helpers'

beforeEach(resetDatabase)

const REPORT = {
  agency: 'police',
  category: 'theft_robbery',
  description: 'My phone was snatched at the Kaneshie bus stop by two men on a motorbike.',
  incidentAt: new Date(Date.now() - 3_600_000).toISOString(),
  latitude: 5.5683,
  longitude: -0.2367,
  isAnonymous: true,
  confirmFacts: true,
}
const police = { role: 'police_officer', officialApproved: true, displayName: 'Inspector Kofi Asare' } as const
const immigration = { role: 'immigration_officer', officialApproved: true, displayName: 'Officer Efua Mensah' } as const
const pdf = () => Buffer.from('%PDF-1.4\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n')
const mp4 = () => Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypisom'), Buffer.alloc(64)])

interface Attachment {
  data: Buffer
  name: string
  type: string
}
function send(client: Browser, data: object = {}, files: Attachment[] = []) {
  const req = client.post('/agency-reports')
  for (const [k, v] of Object.entries({ ...REPORT, ...data })) if (v !== undefined) void req.field(k, String(v))
  for (const f of files) void req.attach('evidence', f.data, { filename: f.name, contentType: f.type })
  return req
}
async function submit(client: Browser, data: object = {}, files: Attachment[] = []) {
  const res = await send(client, data, files)
  if (res.status !== 201) throw new Error(`Report failed: ${JSON.stringify(res.body)}`)
  return res.body.data as { id: string; trackingCode: string; evidence: { id: string; url: string; kind: string }[] }
}

describe('submitting a confidential report', () => {
  it('numbers reports per agency and tells only that agency', async () => {
    const reporter = await signedIn()
    const officer = await signedIn(police)
    const other = await signedIn(immigration)
    const year = new Date().getUTCFullYear()
    const first = await submit(reporter)
    expect(first).toMatchObject({ trackingCode: `POL-${year}-000001`, status: 'submitted', agency: 'police' })
    const gis = await submit(reporter, { agency: 'immigration', category: 'passport_visa_service' })
    expect(gis.trackingCode).toBe(`GIS-${year}-000001`)

    const officerNotes = (await officer.get('/notifications')).body.data as { title: string; body: string }[]
    expect(officerNotes).toHaveLength(1)
    // Notifications may be e-mailed, so they never carry the account of the incident.
    expect(JSON.stringify(officerNotes)).not.toMatch(/snatched|Kaneshie/)
    expect((await other.get('/notifications')).body.data).toHaveLength(1)
  })

  it('checks the form', async () => {
    const reporter = await signedIn()
    expect((await send(reporter, { category: 'human_trafficking' })).status).toBe(400)
    expect((await send(reporter, { confirmFacts: false })).status).toBe(400)
    expect((await send(reporter, { latitude: 51.5, longitude: -0.12 })).status).toBe(400)
    expect((await browser().post('/agency-reports').send(REPORT)).status).toBe(401)
  })

  it('accepts a station only from the chosen agency', async () => {
    const reporter = await signedIn()
    const place = await prisma.agencyPlace.create({
      data: { agency: 'immigration', kind: 'border_checkpoint', name: 'Aflao', region: 'Volta Region' },
    })
    expect((await send(reporter, { placeId: place.id })).status).toBe(400)
    const ok = await submit(reporter, { agency: 'immigration', category: 'border_security', placeId: place.id })
    expect(ok).toMatchObject({ place: { name: 'Aflao', kind: 'border_checkpoint' } })
  })
})

describe('evidence', () => {
  it('keeps files private, cleans photos and checks every file', async () => {
    const reporter = await signedIn()
    const officer = await signedIn(police)
    const stranger = await signedIn()
    const created = await submit(reporter, {}, [
      { data: await photo(), name: 'scene.jpg', type: 'image/jpeg' },
      { data: pdf(), name: 'statement.pdf', type: 'application/pdf' },
      { data: mp4(), name: 'clip.mp4', type: 'video/mp4' },
    ])
    expect(created.evidence.map((e) => e.kind)).toEqual(['photo', 'document', 'video'])
    expect(await readdir('.test-uploads').catch(() => [])).toHaveLength(0)
    expect(await readdir('.test-evidence/files')).toEqual(expect.arrayContaining(
      created.evidence.map(() => expect.stringMatching(/^[0-9a-f-]+\.(jpg|pdf|mp4)$/)),
    ))
    expect(await readdir('.test-evidence/incoming')).toHaveLength(0)

    const url = created.evidence[0]!.url
    expect(url).toMatch(/^\/api\/v1\/agency-reports\/[0-9a-f-]+\/evidence\/[0-9a-f-]+$/)
    const path = url.replace('/api/v1', '')
    const asOfficer = await officer.get(path).buffer(true)
    expect(asOfficer.status).toBe(200)
    expect(asOfficer.headers).toMatchObject({
      'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store',
    })
    expect(asOfficer.headers['content-disposition']).toMatch(/^attachment/)
    expect((asOfficer.body as Buffer).includes('secret-metadata')).toBe(false)
    expect(await sharp(asOfficer.body as Buffer).metadata()).toMatchObject({ format: 'jpeg' })
    expect((await reporter.get(path)).status).toBe(200)
    expect((await stranger.get(path)).status).toBe(404)
    expect((await (await signedIn(immigration)).get(path)).status).toBe(404)
    expect((await browser().get(path)).status).toBe(401)
  })

  it('refuses disguised files and too many videos', async () => {
    const reporter = await signedIn()
    const stored = async () => (await readdir('.test-evidence/files').catch(() => [])).length
    const before = await stored()
    const fake = (type: string) => send(reporter, {}, [{ data: Buffer.from('MZ not really'), name: 'x', type }])
    expect((await fake('application/pdf')).status).toBe(400)
    expect((await fake('video/mp4')).status).toBe(400)
    expect((await fake('image/jpeg')).status).toBe(400)
    expect((await fake('application/x-msdownload')).status).toBe(400)
    const clip = { data: mp4(), name: 'clip.mp4', type: 'video/mp4' }
    const three = await send(reporter, {}, [clip, clip, clip])
    expect(three.status).toBe(400)
    expect(three.body.error.message).toMatch(/2 videos/)
    expect(await stored()).toBe(before)
    expect(await readdir('.test-evidence/incoming')).toHaveLength(0)
    expect(await prisma.agencyReport.count()).toBe(0)
  })
})

describe('who can read reports', () => {
  it('keeps anonymous reporters hidden from officers and administrators', async () => {
    const reporter = await signedIn({ phoneNumber: '+233 24 111 2222' })
    const officer = await signedIn(police)
    const boss = await admin()
    const { id } = await submit(reporter)
    for (const reader of [officer, boss]) {
      const res = await reader.get(`/agency-reports/${id}`)
      expect(res.status).toBe(200)
      expect(res.body.data.reporter).toBeNull()
      expect(JSON.stringify(res.body)).not.toMatch(/Ama Boateng|111 2222|@example\.com/)
    }
    const named = await submit(reporter, { isAnonymous: false })
    const res = await officer.get(`/agency-reports/${named.id}`)
    expect(res.body.data.reporter).toMatchObject({ name: 'Ama Boateng', phoneNumber: '+233 24 111 2222' })
  })

  it('limits officers to their agency and requires approval', async () => {
    const reporter = await signedIn()
    const { id } = await submit(reporter)
    const gis = await signedIn(immigration)
    expect((await gis.get(`/agency-reports/${id}`)).status).toBe(404)
    expect((await gis.get('/agency-reports')).body.data).toHaveLength(0)
    const waiting = await signedIn({ ...police, officialApproved: false })
    expect((await waiting.get('/agency-reports')).status).toBe(403)
    expect((await waiting.get(`/agency-reports/${id}`)).status).toBe(404)
    const mp = await signedIn({ role: 'mp', officialApproved: true, constituency: 'Bantama', region: 'Ashanti Region' })
    expect((await mp.get('/agency-reports')).status).toBe(403)
    expect((await signedIn().then((c) => c.get(`/agency-reports/${id}`))).status).toBe(404)
    const officer = await signedIn(police)
    expect((await officer.get('/agency-reports')).body.data).toHaveLength(1)
    expect((await (await admin()).get('/agency-reports')).body.data).toHaveLength(1)
  })

  it('lists a reporter’s own reports only', async () => {
    const reporter = await signedIn()
    await submit(reporter)
    await submit(await signedIn())
    const mine = await reporter.get('/agency-reports/mine')
    expect(mine.body.data).toHaveLength(1)
  })

  it('never shows the reports in public issue lists or open data', async () => {
    const reporter = await signedIn()
    await submit(reporter)
    await report(reporter)
    const issues = await reporter.get('/issues')
    expect(issues.body.data).toHaveLength(1)
    expect(JSON.stringify(issues.body)).not.toMatch(/snatched/)
    expect(JSON.stringify((await reporter.get('/issues/map')).body)).not.toMatch(/POL-/)
  })

  it('gives officers no power over ordinary issues', async () => {
    const reporter = await signedIn()
    const issue = await report(reporter)
    const officer = await signedIn(police)
    expect((await officer.patch(`/issues/${issue.id}/status`, { status: 'resolved' })).status).toBe(403)
    expect((await officer.get('/analytics')).status).toBe(403)
  })
})

describe('handling a report', () => {
  it('moves through allowed statuses and tells the reporter', async () => {
    const reporter = await signedIn()
    const officer = await signedIn(police)
    const { id } = await submit(reporter)
    expect((await officer.patch(`/agency-reports/${id}/status`, { status: 'resolved' })).status).toBe(409)
    expect((await officer.patch(`/agency-reports/${id}/status`, { status: 'closed' })).status).toBe(400)
    const res = await officer.patch(`/agency-reports/${id}/status`, { status: 'under_review', note: 'Assigned to CID.' })
    expect(res.status).toBe(200)
    expect(res.body.data.status).toBe('under_review')
    const mine = (await reporter.get(`/agency-reports/${id}`)).body.data
    expect(mine.timeline.map((e: { kind: string }) => e.kind)).toEqual(['submitted', 'status_changed'])
    expect(JSON.stringify(mine)).not.toMatch(/Kofi Asare/)
    const notes = (await reporter.get('/notifications')).body.data as { body: string }[]
    expect(notes.some((n) => n.body.includes('Under review'))).toBe(true)
    expect((await reporter.patch(`/agency-reports/${id}/status`, { status: 'investigating' })).status).toBe(404)
  })

  it('lets the reporter and the agency write to each other', async () => {
    const reporter = await signedIn()
    const officer = await signedIn(police)
    const { id } = await submit(reporter)
    expect((await officer.post(`/agency-reports/${id}/messages`, { body: 'Can you describe the motorbike?' })).status).toBe(201)
    expect((await reporter.post(`/agency-reports/${id}/messages`, { body: 'A red Haojue without plates.' })).status).toBe(201)
    expect((await (await signedIn()).post(`/agency-reports/${id}/messages`, { body: 'Hello' })).status).toBe(404)
    const seenByReporter = (await reporter.get(`/agency-reports/${id}`)).body.data.messages
    expect(seenByReporter.map((m: { from: string }) => m.from)).toEqual(['Ghana Police Service', 'You'])
    const seenByOfficer = (await officer.get(`/agency-reports/${id}`)).body.data.messages
    expect(seenByOfficer.map((m: { from: string }) => m.from)).toEqual(['You', 'Reporter'])
    const seenByAdmin = (await (await admin()).get(`/agency-reports/${id}`)).body.data.messages
    expect(seenByAdmin.map((m: { from: string }) => m.from)).toEqual(['Inspector Kofi Asare', 'Reporter'])
  })

  it('allows one escalation after a week without resolution', async () => {
    const reporter = await signedIn()
    const boss = await admin()
    const { id } = await submit(reporter)
    expect((await reporter.post(`/agency-reports/${id}/escalate`)).status).toBe(409)
    await prisma.agencyReport.update({ where: { id }, data: { createdAt: new Date(Date.now() - 8 * 86_400_000) } })
    const res = await reporter.post(`/agency-reports/${id}/escalate`)
    expect(res.status).toBe(200)
    expect(res.body.data.escalatedAt).not.toBeNull()
    expect((await reporter.post(`/agency-reports/${id}/escalate`)).status).toBe(409)
    expect((await boss.get('/notifications')).body.data.length).toBeGreaterThan(0)
    expect((await boss.get('/agency-reports?escalated=true')).body.data).toHaveLength(1)
  })
})

describe('revealing an anonymous reporter', () => {
  it('is for administrators only, needs a reason and is audited', async () => {
    const reporter = await signedIn()
    const { id } = await submit(reporter)
    const officer = await signedIn(police)
    const reason = { reason: 'Court order 2026/115 from the Accra High Court.' }
    expect((await officer.post(`/agency-reports/${id}/reveal`, reason)).status).toBe(403)
    const boss = await admin()
    expect((await boss.post(`/agency-reports/${id}/reveal`, { reason: 'curious' })).status).toBe(400)
    const res = await boss.post(`/agency-reports/${id}/reveal`, reason)
    expect(res.status).toBe(200)
    expect(res.body.data).toMatchObject({ name: 'Ama Boateng', email: reporter.user.email })
    const log = await prisma.auditLog.findFirstOrThrow({ where: { event: 'reporterIdentityRevealed' } })
    expect(log).toMatchObject({ severity: 'critical', userId: boss.user.id })
    expect(log.description).toContain('Court order 2026/115')
    expect(log.description).not.toContain('Ama Boateng')
  })
})

describe('stations, offices and checkpoints', () => {
  it('are kept by administrators and listed for reporters', async () => {
    const boss = await admin()
    const place = { agency: 'police', kind: 'police_station', name: 'Kaneshie District Police', region: 'Greater Accra' }
    const created = await boss.post('/agency-reports/places', place)
    expect(created.status).toBe(201)
    expect((await boss.post('/agency-reports/places', { ...place, kind: 'border_checkpoint' })).status).toBe(400)
    const officer = await signedIn(police)
    expect((await officer.post('/agency-reports/places', place)).status).toBe(403)
    const reporter = await signedIn()
    expect((await reporter.get('/agency-reports/places?agency=police')).body.data).toHaveLength(1)
    await boss.patch(`/agency-reports/places/${created.body.data.id}`, { active: false })
    expect((await reporter.get('/agency-reports/places?agency=police')).body.data).toHaveLength(0)
    expect((await boss.get('/agency-reports/places?agency=police&all=true')).body.data).toHaveLength(1)
  })
})

describe('officer accounts', () => {
  it('signs up an officer who waits for approval', async () => {
    const client = browser()
    const res = await client.post('/auth/register', {
      role: 'police_officer', displayName: 'Yaw Darko', email: 'yaw.darko@example.com', phoneNumber: '+233 20 555 0000',
      serviceNumber: 'GPS/4471', rank: 'Sergeant', region: 'Ashanti', password: PASSWORD, acceptedTerms: true,
    })
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ role: 'police_officer', officialApproved: false, serviceNumber: 'GPS/4471', rank: 'Sergeant' })
    expect((await client.get('/agency-reports')).status).toBe(403)
    const pending = (await (await admin()).get('/admin/users?pending=true')).body.data as { email: string }[]
    expect(pending.map((u) => u.email)).toContain('yaw.darko@example.com')
  })

  it('keeps a deleted reporter’s report without their name, and exports it to them first', async () => {
    const reporter = await signedIn()
    const { id } = await submit(reporter)
    const exported = await reporter.get('/me/export')
    expect(exported.body.agencyReports).toHaveLength(1)
    expect(JSON.stringify(exported.body)).not.toMatch(/reporterId|\.jpg/)
    expect((await reporter.delete('/me', { password: PASSWORD })).status).toBe(200)
    expect(await prisma.agencyReport.findUniqueOrThrow({ where: { id } })).toMatchObject({ reporterId: null })
  })
})
