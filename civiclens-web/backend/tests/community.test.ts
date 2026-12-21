import { beforeEach, describe, expect, it } from 'vitest'
import { EDUCATION_MODULES } from '@civiclens/shared'
import { admin, report, resetDatabase, signedIn } from './helpers'

beforeEach(resetDatabase)

describe('forums', () => {
  const topic = { title: 'Street lights in Osu', category: 'Infrastructure', body: 'When will they be repaired?', tags: ['Lights'] }

  it('supports topics, replies, likes, following and search', async () => {
    const [a, b] = [await signedIn({ region: 'Volta Region' }), await signedIn()]
    const { id } = (await a.post('/forums', topic)).body.data
    expect((await b.post(`/forums/${id}/like`)).body.data).toMatchObject({ likes: 1, hasLiked: true })
    expect((await b.post(`/forums/${id}/like`)).body.data).toMatchObject({ likes: 0, hasLiked: false })
    const first = (await b.post(`/forums/${id}/replies`, { content: 'Soon' })).body.data
    const second = (await a.post(`/forums/${id}/replies`, { content: 'Thanks', parentId: first.id })).body.data
    const third = (await b.post(`/forums/${id}/replies`, { content: 'Welcome', parentId: second.id })).body.data
    expect([second.parentId, third.parentId]).toEqual([first.id, first.id])
    expect((await a.get(`/forums/${id}`)).body.data).toMatchObject({ replies: 3, views: 1, isFollowing: true, tags: ['lights'] })
    expect((await a.get('/notifications/unread-count')).body.data.count).toBe(2)
    const count = async (who: typeof a, query: string) => (await who.get(`/forums?${query}`)).body.meta.total
    expect([await count(a, 'filter=district'), await count(b, 'filter=district')]).toEqual([1, 0])
    expect([await count(a, 'filter=following'), await count(b, 'filter=following')]).toEqual([1, 0])
    expect([await count(b, 'q=lights'), await count(b, 'q=water')]).toEqual([1, 0])
  })

  it('lets authors and administrators delete, and only administrators pin', async () => {
    const [a, b, boss] = [await signedIn(), await signedIn(), await admin()]
    const { id } = (await a.post('/forums', topic)).body.data
    expect((await b.delete(`/forums/${id}`)).status).toBe(403)
    expect((await a.post(`/forums/${id}/pin`)).status).toBe(403)
    expect((await boss.post(`/forums/${id}/pin`)).body.data.isPinned).toBe(true)
    expect((await boss.delete(`/forums/${id}`)).status).toBe(200)
    expect((await a.get(`/forums/${id}`)).status).toBe(404)
  })
})

describe('service requests', () => {
  const input = { serviceCode: 'building_permit', description: 'Permit for a small shop' }

  it('can be followed by the requester and processed by staff', async () => {
    const [a, b, boss] = [await signedIn(), await signedIn(), await admin()]
    const { id, trackingCode } = (await a.post('/service-requests', input)).body.data
    expect(trackingCode).toMatch(/^REQ-\d{4}-000001$/)
    expect((await b.get(`/service-requests/${id}`)).status).toBe(404)
    expect((await b.get(`/tracking/${trackingCode}`)).status).toBe(404)
    expect((await b.get('/service-requests?scope=all')).status).toBe(403)
    expect((await a.patch(`/service-requests/${id}`, { status: 'completed' })).status).toBe(403)

    const updated = await boss.patch(`/service-requests/${id}`, { status: 'processing', estimatedCompletion: '2027-01-15', note: 'Started' })
    expect(updated.body.data).toMatchObject({ status: 'processing', estimatedCompletion: '2027-01-15' })
    await boss.patch(`/service-requests/${id}`, { assignedTo: 'Desk 4' })
    const cleared = await boss.patch(`/service-requests/${id}`, { assignedTo: '', estimatedCompletion: '' })
    expect(cleared.body.data).toMatchObject({ assignedTo: null, estimatedCompletion: null, status: 'processing' })
    await a.post(`/service-requests/${id}/messages`, { message: 'Any news?' })
    expect((await boss.get('/notifications')).body.data[0].body).toBe('Any news?')
    expect((await a.get(`/service-requests/${id}`)).body.data.events).toHaveLength(3)
    expect((await a.get(`/tracking/${trackingCode.toLowerCase()}`)).body.data.status).toBe('processing')
  })

  it('lists issues and requests together', async () => {
    const a = await signedIn()
    await report(a)
    await a.post('/service-requests', input)
    expect((await a.get('/tracking')).body.data.map((t: { kind: string }) => t.kind).sort()).toEqual(['issue', 'request'])
  })
})

describe('civic hub', () => {
  it('never sends the answers before the quiz is handed in', async () => {
    const text = JSON.stringify((await (await signedIn()).get('/civic/modules')).body)
    expect(text).not.toContain('correctIndex')
    expect(text).not.toContain(EDUCATION_MODULES[0]!.quiz[0]!.explanation)
  })

  it('pays only for improvement', async () => {
    const a = await signedIn()
    const module = EDUCATION_MODULES.find((m) => m.quiz.length === 2)!
    const right = module.quiz.map((q) => q.correctIndex)
    const half = [right[0]!, right[1]! === 0 ? 1 : 0]
    const submit = async (answers: number[]) => (await a.post(`/civic/modules/${module.id}/quiz`, { answers })).body.data
    expect(await submit(half)).toMatchObject({ correct: 1, percentage: 50, passed: false, pointsEarned: 25 + 15 })
    expect(await submit(right)).toMatchObject({ correct: 2, passed: true, pointsEarned: 25 })
    expect(await submit(right)).toMatchObject({ pointsEarned: 0 })
    expect((await a.get('/civic/progress')).body.data.points).toBe(65)
    expect((await a.post(`/civic/modules/${module.id}/quiz`, { answers: [0] })).status).toBe(400)
  })

  it('completes a challenge once and ranks people', async () => {
    const [a, b] = [await signedIn(), await signedIn()]
    for (let i = 0; i < 4; i++) await report(a)
    // 4 reports, the first-report badge and the weekly challenge
    expect((await a.get('/civic/progress')).body.data).toMatchObject({ points: 80, level: 1, streak: 1 })
    const weekly = (await a.get('/civic/challenges')).body.data[0]
    expect(weekly).toMatchObject({ current: 3, target: 3, isCompleted: true })
    const board = (await b.get('/civic/leaderboard')).body.data
    expect(board).toEqual([expect.objectContaining({ rank: 1, points: 80, issuesReported: 4, isMe: false })])
  })
})

it('keeps notifications private', async () => {
  const [a, b] = [await signedIn(), await signedIn()]
  const { id } = await report(a)
  await b.post(`/issues/${id}/comments`, { content: 'Me too' })
  const [note] = (await a.get('/notifications')).body.data
  expect((await b.post(`/notifications/${note.id}/read`)).status).toBe(404)
  expect((await b.delete(`/notifications/${note.id}`)).status).toBe(404)
  expect((await a.post(`/notifications/${note.id}/read`)).status).toBe(200)
  expect((await a.get('/notifications/unread-count')).body.data.count).toBe(0)
})
