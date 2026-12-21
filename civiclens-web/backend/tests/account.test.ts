import { beforeEach, describe, expect, it } from 'vitest'
import { prisma } from '../src/database/prisma'
import { PASSWORD, admin, photo, report, resetDatabase, signedIn } from './helpers'

beforeEach(resetDatabase)

describe('profile', () => {
  it('changes contact details but not the role', async () => {
    const a = await signedIn()
    const res = await a.patch('/me', { displayName: 'Ama Owusu', region: 'Volta', role: 'admin', officialApproved: true, points: 9999 })
    expect(res.body.data).toMatchObject({ displayName: 'Ama Owusu', region: 'Volta Region', role: 'citizen', officialApproved: false })
    expect((await a.patch('/me', { phoneNumber: '0240000000' })).body.data).toMatchObject({ region: 'Volta Region', phoneNumber: '0240000000' })
  })

  it('does not let officials move their own area of responsibility', async () => {
    const a = await signedIn({ role: 'regional_minister', officialApproved: true, region: 'Volta Region' })
    expect((await a.patch('/me', { region: 'Ashanti' })).status).toBe(400)
    expect((await a.patch('/me', { region: 'Volta', displayName: 'New Name' })).status).toBe(200)
  })

  it('stores a photo and merges preferences', async () => {
    const a = await signedIn()
    const res = await a.put('/me/photo').attach('photo', await photo(), { filename: 'me.jpg', contentType: 'image/jpeg' })
    expect(res.body.data.photoUrl).toMatch(/^\/uploads\/avatar-/)
    await a.patch('/me/preferences', { language: 'tw' })
    const prefs = (await a.patch('/me/preferences', { emailNotifications: true })).body.data.preferences
    expect(prefs).toMatchObject({ language: 'tw', emailNotifications: true, notificationsEnabled: true })
    expect((await a.patch('/me/preferences', { language: 'xx' })).status).toBe(400)
  })
})

describe('privacy', () => {
  it('exports my data without secrets or other people', async () => {
    const [a, b] = [await signedIn(), await signedIn({ displayName: 'Someone Else' })]
    await report(a)
    await report(b, { title: 'Report by another person' })
    const res = await a.get('/me/export')
    expect(res.headers['content-disposition']).toContain('civiclens-my-data.json')
    const text = JSON.stringify(res.body)
    expect(res.body.issues).toHaveLength(1)
    expect(text).not.toMatch(/argon2|tokenHash|cardHash|Report by another person/)
  })

  it('deletes the account, and keeps public contributions without a name', async () => {
    const [a, b] = [await signedIn({ displayName: 'Leaving Person' }), await signedIn()]
    const { id } = await report(a)
    await a.post(`/issues/${id}/comments`, { content: 'A comment' })
    const remove = (password: string) => a.agent.delete('/api/v1/me').set('X-Requested-With', 'CivicLens').send({ password })
    expect((await remove('wrong')).status).toBe(400)
    expect((await remove(PASSWORD)).status).toBe(200)
    expect((await a.get('/me')).status).toBe(401)
    expect(await prisma.user.count()).toBe(1)
    const issue = await b.get(`/issues/${id}`)
    expect(issue.body.data.reporterName).toBe('Former user')
    expect((await b.get(`/issues/${id}/comments`)).body.data[0].userName).toBe('Former user')
  })

  it('does not let the last administrator leave', async () => {
    const a = await admin()
    const remove = () => a.agent.delete('/api/v1/me').set('X-Requested-With', 'CivicLens').send({ password: PASSWORD })
    expect((await remove()).status).toBe(409)
    await admin()
    expect((await remove()).status).toBe(200)
  })

  it('shows only my own activity', async () => {
    const a = await signedIn()
    await signedIn()
    const { data } = (await a.get('/me/activity')).body
    expect(data).toHaveLength(1)
    expect(data[0]).toMatchObject({ event: 'login', userId: a.user.id })
  })
})

describe('identity check', () => {
  const card = { cardNumber: 'gha-123456789-0', dateOfBirth: '1990-05-01' }

  it('is decided by an administrator, and then forgets the number', async () => {
    const [a, boss] = [await signedIn(), await admin()]
    expect((await a.post('/verification', { ...card, cardNumber: '123' })).status).toBe(400)
    expect((await a.post('/verification', card)).body.data).toMatchObject({ status: 'pending', cardHint: 'GHA-•••••6789-0' })
    expect((await a.post('/verification', card)).status).toBe(409)
    expect((await prisma.verification.findFirstOrThrow()).cardEncrypted).not.toContain('123456789')

    const [request] = (await boss.get('/admin/verifications')).body.data
    expect(request.cardNumber).toBe('GHA-123456789-0')
    expect((await boss.post(`/admin/verifications/${request.id}/review`, { decision: 'failed' })).status).toBe(400)
    expect((await boss.post(`/admin/verifications/${request.id}/review`, { decision: 'verified' })).status).toBe(200)
    expect((await boss.post(`/admin/verifications/${request.id}/review`, { decision: 'verified' })).status).toBe(409)
    expect((await prisma.verification.findFirstOrThrow()).cardEncrypted).toBeNull()
    expect((await a.get('/me')).body.data.isVerified).toBe(true)
    expect((await a.get('/civic/progress')).body.data.points).toBe(100)
  })

  it('accepts one card for one account only', async () => {
    const boss = await admin()
    const decide = async () => {
      const [request] = (await boss.get('/admin/verifications')).body.data
      return boss.post(`/admin/verifications/${request.id}/review`, { decision: 'verified' })
    }
    await (await signedIn()).post('/verification', card)
    expect((await decide()).status).toBe(200)
    await (await signedIn()).post('/verification', card)
    expect((await decide()).status).toBe(409)
  })
})
