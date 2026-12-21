import { beforeEach, describe, expect, it } from 'vitest'
import type { Router } from 'express'
import { ENDPOINTS } from '../src/docs/endpoints'
import { apiRoutes } from '../src/routes'
import { browser, report, resetDatabase, signedIn } from './helpers'

beforeEach(resetDatabase)

interface Layer {
  route?: { path: string; methods: Record<string, boolean> }
  handle: Router & { stack?: Layer[] }
  matchers?: ((path: string) => false | { path: string })[]
}

describe('every endpoint', () => {
  it('that is documented exists and asks for a login unless it is public', async () => {
    const id = '00000000-0000-4000-8000-000000000000'
    for (const e of ENDPOINTS) {
      const res = await browser()[e.method](e.path.replace(/:\w+/g, id))
      const label = `${e.method} ${e.path}`
      if (e.access === 'public') expect([label, res.status === 401 || res.body.error?.message === 'Endpoint not found']).toEqual([label, false])
      else expect([label, res.status]).toEqual([label, 401])
    }
  })

  it('that exists is documented', () => {
    const count = (layers: Layer[]): number =>
      layers.reduce((n, l) => n + (l.route ? Object.keys(l.route.methods).length : l.handle.stack ? count(l.handle.stack) : 0), 0)
    expect(count((apiRoutes(1) as unknown as { stack: Layer[] }).stack)).toBe(ENDPOINTS.length)
  })
})

describe('the server', () => {
  it('reports its health and describes itself', async () => {
    expect((await browser().get('/health')).body.data.status).toBe('ok')
    expect((await browser().get('/health/ready')).body.data.status).toBe('ready')
    const doc = (await browser().get('/docs.json')).body
    expect(doc.paths['/issues/{id}/status'].patch.requestBody).toBeTruthy()
  })

  it('sends security headers and hides its internals', async () => {
    const res = await browser().get('/nothing-here')
    expect(res.status).toBe(404)
    expect(res.headers['content-security-policy']).toContain("script-src 'self'")
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-powered-by']).toBeUndefined()
    const broken = await browser().post('/auth/login').set('Content-Type', 'application/json').send('{"broken')
    expect(broken.status).toBe(400)
    expect(broken.text).not.toMatch(/SyntaxError|node_modules/)
    expect((await browser().agent.get('/uploads/..%2F..%2Fpackage.json')).status).toBe(401)
    expect((await (await signedIn()).agent.get('/uploads/..%2Fpackage.json')).status).not.toBe(200)
  })

  it('treats hostile text as text', async () => {
    const a = await signedIn()
    const title = `'; DROP TABLE "Issue"; -- <script>`
    const { id } = await report(a, { title })
    expect((await a.get(`/issues/${id}`)).body.data.title).toBe(title)
    expect((await a.get(`/issues?q=${encodeURIComponent(title)}`)).body.meta.total).toBe(1)
  })
})

describe('open data', () => {
  it('is public, has no personal data and counts downloads', async () => {
    const a = await signedIn({ displayName: 'Private Person' })
    await report(a, { title: 'A pothole, with "quotes"' })
    const csv = await browser().get('/open-data/issues/download?format=csv')
    expect(csv.text).toContain('"A pothole, with ""quotes"""')
    const json = await browser().get('/open-data/issues/download?format=json').buffer(true)
    expect(JSON.parse(json.text)).toHaveLength(1)
    expect(csv.text + json.text).not.toMatch(/Private Person|reporter|@example/)
    const hosted = (await browser().get('/open-data/datasets')).body.data.filter((d: { isHosted: boolean }) => d.isHosted)
    expect(hosted).toEqual([expect.objectContaining({ downloadCount: 2 })])
    expect((await browser().get('/open-data/trends')).body.data.at(-1)).toMatchObject({ reported: 1, resolved: 0 })
    expect((await browser().get('/open-data/statistics')).body.data.total).toBe(1)
  })
})
