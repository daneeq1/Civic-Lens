import {
  SERVICE_STATUS_LABELS, createServiceRequestSchema, getCivicService, serviceMessageSchema, serviceRequestQuery,
  updateServiceRequestSchema, type ServiceRequestDto, type TrackedItemDto,
} from '@civiclens/shared'
import type { z } from 'zod'
import { prisma } from '../../database/prisma'
import type { Issue, ServiceRequest, User } from '../../generated/prisma/client'
import { isStaff } from '../../middleware/session'
import { audit } from '../../services/audit'
import { notify } from '../../services/notifier'
import { nextTrackingCode } from '../../services/trackingCode'
import { dayOrNull, fromDay, iso } from '../../utils/dates'
import { forbidden, notFound } from '../../utils/errors'
import { pageMeta, paging, type RequestContext } from '../../utils/http'
import { FORMER_USER } from '../users/users.mapper'
import * as repo from './requests.repository'

const service = (code: string) => getCivicService(code) ?? getCivicService('other')!

function toDto(r: repo.RequestRow): ServiceRequestDto {
  const { name, type, department } = service(r.serviceCode)
  return {
    id: r.id,
    trackingCode: r.trackingCode,
    serviceCode: r.serviceCode,
    title: name,
    type,
    department,
    description: r.description,
    status: r.status,
    assignedTo: r.assignedTo,
    estimatedCompletion: dayOrNull(r.estimatedCompletion),
    requesterName: r.requester.displayName,
    createdAt: iso(r.createdAt),
    updatedAt: iso(r.updatedAt),
    events: r.events.map((e) => ({
      id: e.id,
      kind: e.kind,
      status: e.status,
      message: e.message,
      byName: e.user?.displayName ?? FORMER_USER,
      createdAt: iso(e.createdAt),
    })),
  }
}

const trackedIssue = (i: Issue): TrackedItemDto => ({
  kind: 'issue',
  id: i.id,
  trackingCode: i.trackingCode,
  title: i.title,
  status: i.status,
  updatedAt: iso(i.updatedAt),
})
const trackedRequest = (r: ServiceRequest): TrackedItemDto => ({
  kind: 'request',
  id: r.id,
  trackingCode: r.trackingCode,
  title: service(r.serviceCode).name,
  status: r.status,
  updatedAt: iso(r.updatedAt),
})

/** Other people's requests look as if they did not exist. */
async function visible(user: User, id: string) {
  const request = await repo.find(id)
  if (!request || (request.requesterId !== user.id && !isStaff(user))) throw notFound('Request')
  return request
}

export async function list(user: User, q: z.output<typeof serviceRequestQuery>) {
  if (q.scope === 'all' && !isStaff(user)) throw forbidden()
  const where = { ...(q.scope === 'mine' && { requesterId: user.id }), ...(q.status && { status: q.status }) }
  const [rows, total] = await repo.list(where, paging(q))
  return { items: rows.map(toDto), meta: pageMeta(q, total) }
}

export const detail = async (user: User, id: string) => toDto(await visible(user, id))

export async function create(user: User, data: z.output<typeof createServiceRequestSchema>) {
  const request = await prisma.$transaction(async (tx) =>
    repo.create(tx, {
      ...data,
      requesterId: user.id,
      trackingCode: await nextTrackingCode(tx, 'REQ'),
      events: { create: { kind: 'status', status: 'submitted', userId: user.id } },
    }),
  )
  return toDto(request)
}

export async function update(
  user: User,
  id: string,
  data: z.output<typeof updateServiceRequestSchema>,
  ctx: RequestContext,
) {
  const request = await visible(user, id)
  const status = data.status !== request.status ? data.status : undefined
  await prisma.$transaction(async (tx) => {
    await repo.update(tx, id, {
      ...(status && { status }),
      ...(data.assignedTo !== undefined && { assignedTo: data.assignedTo }),
      ...(data.estimatedCompletion !== undefined && {
        estimatedCompletion: data.estimatedCompletion && fromDay(data.estimatedCompletion),
      }),
    })
    if (status || data.note) {
      await repo.addEvent(tx, {
        requestId: id,
        userId: user.id,
        kind: status ? 'status' : 'message',
        status: status ?? null,
        message: data.note ?? null,
      })
    }
  })
  const summary = status ? `is now ${SERVICE_STATUS_LABELS[status]}` : 'was updated'
  await audit(ctx, { event: 'adminAction', userId: user.id, description: `Request ${request.trackingCode} ${summary}` })
  if (request.requesterId !== user.id) {
    await notify([request.requesterId], {
      title: 'Service request update',
      body: `${service(request.serviceCode).name} (${request.trackingCode}) ${summary}.`,
      link: `/services?request=${id}`,
    })
  }
  return detail(user, id)
}

/** "Contact": a message between the requester and the staff handling the request. */
export async function sendMessage(user: User, id: string, { message }: z.output<typeof serviceMessageSchema>) {
  const request = await visible(user, id)
  await prisma.$transaction(async (tx) => {
    await repo.addEvent(tx, { requestId: id, userId: user.id, kind: 'message', message })
    await repo.update(tx, id, { updatedAt: new Date() })
  })
  const fromRequester = request.requesterId === user.id
  const staff = fromRequester
    ? await prisma.user.findMany({
        where: { role: { in: ['admin', 'official'] }, officialApproved: true, status: 'active' },
        select: { id: true },
      })
    : []
  await notify(fromRequester ? staff.map((s) => s.id) : [request.requesterId], {
    title: `Message about ${request.trackingCode}`,
    body: message.slice(0, 200),
    link: fromRequester ? `/admin/requests?request=${id}` : `/services?request=${id}`,
  })
  return detail(user, id)
}

export async function tracked(user: User): Promise<TrackedItemDto[]> {
  const [issues, requests] = await repo.mine(user.id)
  return [...issues.map(trackedIssue), ...requests.map(trackedRequest)].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export async function track(user: User, input: string): Promise<TrackedItemDto> {
  const code = input.trim().toUpperCase()
  const issue = await repo.findIssueByCode(code)
  if (issue) return trackedIssue(issue)
  const request = await repo.findByCode(code)
  if (request && (request.requesterId === user.id || isStaff(user))) return trackedRequest(request)
  throw notFound('Tracking number')
}
