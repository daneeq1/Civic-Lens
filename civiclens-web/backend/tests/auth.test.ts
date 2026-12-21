import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import { createApp } from '../src/app'
import { prisma } from '../src/database/prisma'
import * as mailer from '../src/services/mailer'
import { PASSWORD, app, browser, createUser, resetDatabase, signedIn } from './helpers'

beforeEach(resetDatabase)
const citizen = {
  role: 'citizen', displayName: 'Ama Boateng', email: 'Ama@Example.com', password: 'secret1', region: 'Ashanti', acceptedTerms: true,
}

describe('registration', () => {
  it('creates a citizen, signs in and never returns the hash', async () => {
    const b = browser()
    const res = await b.post('/auth/register', citizen)
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ email: 'ama@example.com', role: 'citizen', region: 'Ashanti Region', isVerified: false })
    expect(JSON.stringify(res.body)).not.toContain('argon2')
    expect((await prisma.user.findFirstOrThrow()).passwordHash).toMatch(/^\$argon2id\$/)
    expect((await b.get('/auth/session')).body.data.email).toBe('ama@example.com')
  })

  it('looks up the party of an MP and leaves the account unapproved', async () => {
    const res = await browser().post('/auth/register', {
      ...citizen, role: 'mp', password: 'longenough', phoneNumber: '0240000000',
      region: 'Northern Region', constituency: 'Yendi', party: 'XYZ', officialApproved: true,
    })
    expect(res.status).toBe(201)
    expect(res.body.data).toMatchObject({ role: 'mp', constituency: 'Yendi', officialApproved: false })
    expect(['NDC', 'NPP', 'IND']).toContain(res.body.data.party)
  })

  it('refuses privileged roles, bad input and used addresses', async () => {
    expect((await browser().post('/auth/register', { ...citizen, role: 'admin' })).status).toBe(400)
    const short = await browser().post('/auth/register', { ...citizen, password: '123' })
    expect(short.body.error.fields.password).toBe('Password must be at least 6 characters')
    await browser().post('/auth/register', citizen)
    expect((await browser().post('/auth/register', citizen)).status).toBe(409)
  })
})

describe('login', () => {
  it('answers the same for a wrong password and an unknown address', async () => {
    const user = await createUser()
    const wrong = await browser().post('/auth/login', { email: user.email, password: 'nope' })
    const unknown = await browser().post('/auth/login', { email: 'nobody@example.com', password: 'nope' })
    expect([wrong.status, unknown.status]).toEqual([401, 401])
    expect(wrong.body).toEqual(unknown.body)
  })

  it('locks the account after five failures, even for the right password', async () => {
    const user = await createUser()
    for (let i = 0; i < 5; i++) await browser().post('/auth/login', { email: user.email, password: 'nope' })
    const res = await browser().post('/auth/login', { email: user.email, password: PASSWORD })
    expect([res.status, res.body.error.code]).toEqual([429, 'ACCOUNT_LOCKED'])
    expect(await prisma.auditLog.count({ where: { event: 'securityAlert' } })).toBe(1)
    await prisma.user.update({ where: { id: user.id }, data: { lockedUntil: new Date(Date.now() - 1) } })
    expect((await browser().post('/auth/login', { email: user.email, password: PASSWORD })).status).toBe(200)
  })

  it('refuses suspended accounts and ends their sessions', async () => {
    const a = await signedIn()
    await prisma.user.update({ where: { id: a.user.id }, data: { status: 'suspended' } })
    expect((await a.get('/me')).status).toBe(401)
    expect((await browser().post('/auth/login', { email: a.user.email, password: PASSWORD })).status).toBe(403)
  })

  it('limits attempts per address', async () => {
    const limited = createApp({ api: 1000, auth: 2, write: 1000 })
    const attempt = () =>
      request(limited).post('/api/v1/auth/login').set('X-Requested-With', 'CivicLens').send({ email: 'a@b.co', password: 'x' })
    expect([(await attempt()).status, (await attempt()).status, (await attempt()).status]).toEqual([401, 401, 429])
  })
})

describe('sessions', () => {
  it('uses an HttpOnly cookie and stores only its hash', async () => {
    const user = await createUser()
    const res = await browser().post('/auth/login', { email: user.email, password: PASSWORD })
    const cookie = res.headers['set-cookie']![0]!
    expect(cookie).toMatch(/HttpOnly/)
    expect(cookie).toMatch(/SameSite=Lax/)
    expect((await prisma.session.findFirstOrThrow()).tokenHash).not.toBe(cookie.split(/[=;]/)[1])
  })

  it('ends on logout and on expiry', async () => {
    const a = await signedIn()
    const b = await signedIn()
    await a.post('/auth/logout')
    expect((await a.get('/me')).status).toBe(401)
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1) } })
    expect((await b.get('/me')).status).toBe(401)
  })

  it('can be listed and ended, but only by their owner', async () => {
    const a = await signedIn()
    const b = await signedIn()
    const [own] = (await a.get('/me/sessions')).body.data
    expect(own.isCurrent).toBe(true)
    expect((await b.delete(`/me/sessions/${own.id}`)).status).toBe(404)
    expect((await a.delete(`/me/sessions/${own.id}`)).status).toBe(200)
    expect((await a.get('/me')).status).toBe(401)
  })
})

describe('cross-site requests', () => {
  it('are refused without the header or from another origin', async () => {
    const body = { email: 'a@b.co', password: 'x' }
    expect((await request(app).post('/api/v1/auth/login').send(body)).status).toBe(403)
    const foreign = await browser().post('/auth/login', body).set('Origin', 'https://evil.example')
    expect(foreign.body.error.code).toBe('CSRF')
    expect((await browser().post('/auth/login', body).set('Origin', 'http://localhost:5173')).status).toBe(401)
  })
})

describe('passwords', () => {
  it('resets by e-mail, once, and ends all sessions', async () => {
    const send = vi.spyOn(mailer, 'sendMail').mockResolvedValue()
    const a = await signedIn()
    expect((await browser().post('/auth/forgot-password', { email: 'nobody@example.com' })).status).toBe(200)
    expect((await browser().post('/auth/forgot-password', { email: a.user.email })).status).toBe(200)
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1))
    const token = /#token=(\S+)/.exec(send.mock.calls[0]![0].text)![1]!
    expect((await prisma.passwordResetToken.findFirstOrThrow()).tokenHash).not.toBe(token)

    const input = { token, password: 'brand new password' }
    expect((await browser().post('/auth/reset-password', input)).status).toBe(200)
    expect((await browser().post('/auth/reset-password', input)).status).toBe(400)
    expect((await a.get('/me')).status).toBe(401)
    expect((await browser().post('/auth/login', { email: a.user.email, password: input.password })).status).toBe(200)
    send.mockRestore()
  })

  it('needs the current password for a change and keeps only this session', async () => {
    const a = await signedIn()
    const other = browser()
    await other.post('/auth/login', { email: a.user.email, password: PASSWORD })
    const change = (currentPassword: string) => a.post('/auth/change-password', { currentPassword, newPassword: 'another password' })
    expect((await change('wrong')).body.error.fields.currentPassword).toBeTruthy()
    expect((await change(PASSWORD)).status).toBe(200)
    expect((await a.get('/me')).status).toBe(200)
    expect((await other.get('/me')).status).toBe(401)
  })

  it('cannot be guessed from inside a session', async () => {
    const a = await signedIn()
    const change = (currentPassword: string) => a.post('/auth/change-password', { currentPassword, newPassword: 'another password' })
    for (let i = 0; i < 5; i++) expect((await change('wrong')).status).toBe(400)
    expect((await change(PASSWORD)).status).toBe(429)
  })
})
