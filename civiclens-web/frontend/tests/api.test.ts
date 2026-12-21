import { describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '@/services/api'
import { fail, ok, serve } from './helpers'

describe('API client', () => {
  it('sends the header against forged requests, the cookie and JSON', async () => {
    const fetchMock = serve({ 'POST /issues/i1/vote': ok({ upvotes: 1 }) })
    await expect(api.post('/issues/i1/vote', { a: 1 })).resolves.toEqual({ upvotes: 1 })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/issues/i1/vote',
      expect.objectContaining({
        credentials: 'include',
        body: '{"a":1}',
        headers: { 'X-Requested-With': 'CivicLens', 'Content-Type': 'application/json' },
      }),
    )
  })

  it('leaves the content type of forms with files to the browser', async () => {
    const fetchMock = serve({ 'PUT /me/photo': ok({}) })
    await api.put('/me/photo', new FormData())
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({ 'X-Requested-With': 'CivicLens' })
  })

  it('leaves out empty filters and escapes the others', async () => {
    const fetchMock = serve({ 'GET /issues': ok([], { total: 0, page: 1, limit: 20, pages: 0 }) })
    await api.page('/issues', { q: 'a&b=c', status: '', region: undefined, page: 2 })
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/issues?q=a%26b%3Dc&page=2')
  })

  it('turns every kind of failure into an ApiError', async () => {
    serve({
      'GET /a': fail(422, 'VALIDATION', 'Please check the form', { title: 'Too short' }),
      'GET /b': () => Promise.resolve(new Response('<html>Bad gateway</html>', { status: 502 })),
      'GET /c': () => Promise.reject(new TypeError('Failed to fetch')),
    })
    await expect(api.get('/a')).rejects.toMatchObject({ status: 422, code: 'VALIDATION', fields: { title: 'Too short' } })
    await expect(api.get('/b')).rejects.toMatchObject({ status: 502, message: 'Something went wrong. Please try again.' })
    await expect(api.get('/c')).rejects.toMatchObject({ status: 0, message: 'Please check your internet connection' })
    await expect(api.get('/c')).rejects.toBeInstanceOf(ApiError)
  })

  it('saves downloads under the name given by the server, and never saves an error as a file', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => undefined }))
    serve({
      'GET /file': () => Promise.resolve(new Response('a,b', { headers: { 'Content-Disposition': 'attachment; filename="report.csv"' } })),
      'GET /denied': fail(403, 'FORBIDDEN', 'No access'),
    })
    await api.download('/file')
    expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe('report.csv')
    await expect(api.download('/denied')).rejects.toMatchObject({ status: 403 })
    expect(click).toHaveBeenCalledTimes(1)
  })
})
