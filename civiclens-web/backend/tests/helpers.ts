import { randomUUID } from 'node:crypto'
import request from 'supertest'
import sharp from 'sharp'
import { createApp } from '../src/app'
import { prisma } from '../src/database/prisma'
import type { Prisma, User } from '../src/generated/prisma/client'
import { hashPassword } from '../src/utils/crypto'

export const app = createApp({ api: 100_000, auth: 100_000, write: 100_000 })
export const PASSWORD = 'correct horse battery'
const passwordHash = hashPassword(PASSWORD)

export async function resetDatabase(): Promise<void> {
  const tables = await prisma.$queryRaw<{ name: string }[]>`
    SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.name}"`).join(', ')} CASCADE`)
}

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'
/** A browser: keeps its cookies and sends the header the website sends. */
export function browser() {
  const agent = request.agent(app)
  const call = (method: Method) => (path: string, body?: object) => {
    const req = agent[method](`/api/v1${path}`).set('X-Requested-With', 'CivicLens')
    return body ? req.send(body) : req
  }
  return {
    agent, get: call('get'), post: call('post'), put: call('put'), patch: call('patch'), delete: call('delete'),
  }
}
export type Browser = ReturnType<typeof browser>

export async function createUser(data: Partial<Prisma.UserUncheckedCreateInput> = {}): Promise<User> {
  return prisma.user.create({
    data: {
      email: `${randomUUID()}@example.com`,
      displayName: 'Ama Boateng',
      passwordHash: await passwordHash,
      ...data,
    },
  })
}

export async function signedIn(data: Partial<Prisma.UserUncheckedCreateInput> = {}) {
  const user = await createUser(data)
  const client = browser()
  const res = await client.post('/auth/login', { email: user.email, password: PASSWORD })
  if (res.status !== 200) throw new Error(`Login failed: ${JSON.stringify(res.body)}`)
  return { user, ...client }
}
export const admin = () => signedIn({ role: 'admin', officialApproved: true, displayName: 'Ad Min' })

export const ISSUE = {
  title: 'Pothole on Ring Road',
  description: 'A large pothole near the hospital entrance.',
  category: 'roads',
  region: 'Ashanti Region',
  constituency: 'Bantama',
  latitude: 6.7,
  longitude: -1.63,
  isAnonymous: false,
}
export async function report(client: Browser, data: object = {}) {
  const res = await client.post('/issues', { ...ISSUE, ...data })
  if (res.status !== 201) throw new Error(`Report failed: ${JSON.stringify(res.body)}`)
  return res.body.data as { id: string; trackingCode: string }
}

export const photo = () =>
  sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#1565C0' } })
    .withExif({ IFD0: { Copyright: 'secret-metadata' } })
    .jpeg()
    .toBuffer()
