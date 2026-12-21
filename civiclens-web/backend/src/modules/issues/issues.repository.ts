import { LIMITS, districtKey, normalizeRegion, type IssueListQuery, type IssueSort } from '@civiclens/shared'
import { prisma, type Db } from '../../database/prisma'
import { Prisma, type User } from '../../generated/prisma/client'
import { paging } from '../../utils/http'
import { containsText } from '../../utils/search'

const include = (viewerId: string | undefined) =>
  ({
    images: { select: { file: true }, orderBy: { position: 'asc' } },
    reporter: { select: { displayName: true } },
    votes: { where: { userId: viewerId ?? '00000000-0000-0000-0000-000000000000' }, select: { userId: true } },
    _count: { select: { votes: true, comments: true } },
  }) satisfies Prisma.IssueInclude

export type IssueRow = Prisma.IssueGetPayload<{ include: ReturnType<typeof include> }>

const ORDER: Record<IssueSort, Prisma.IssueOrderByWithRelationInput[]> = {
  newest: [{ createdAt: 'desc' }, { id: 'asc' }],
  oldest: [{ createdAt: 'asc' }, { id: 'asc' }],
  most_upvoted: [{ votes: { _count: 'desc' } }, { createdAt: 'desc' }, { id: 'asc' }],
  most_discussed: [{ comments: { _count: 'desc' } }, { createdAt: 'desc' }, { id: 'asc' }],
}

const NOTHING: Prisma.IssueWhereInput = { id: { in: [] } }

/** The SQL form of canManageIssue; tests/issues.test.ts checks that both agree. */
export function scopeWhere(user: User): Prisma.IssueWhereInput {
  if (!user.officialApproved) return NOTHING
  switch (user.role) {
    case 'admin':
    case 'official':
      return {}
    case 'mp':
      return user.constituency ? { constituency: user.constituency } : NOTHING
    case 'regional_minister': {
      const region = normalizeRegion(user.region)
      return region ? { region } : NOTHING
    }
    case 'cabinet_minister':
      return { OR: user.issueCategories.map((c) => ({ category: { equals: c.toLowerCase() as IssueRow['category'] } })) }
    case 'local_assembly': {
      const key = districtKey(user.district)
      const region = normalizeRegion(user.region)
      return key ? { OR: [{ districtKey: key }, { constituencyKey: key }], ...(region && { region }) } : NOTHING
    }
    default:
      return NOTHING
  }
}

export function listWhere(q: Partial<IssueListQuery>, viewer?: User): Prisma.IssueWhereInput {
  const contains = q.q ? containsText(q.q) : null
  const and: Prisma.IssueWhereInput[] = []
  if (q.scope === 'mine') and.push(viewer ? { reporterId: viewer.id } : NOTHING)
  if (q.scope === 'assigned') and.push(viewer ? scopeWhere(viewer) : NOTHING)
  if (contains) {
    const fields = ['title', 'description', 'address', 'district', 'constituency', 'trackingCode'] as const
    and.push({ OR: fields.map((f) => ({ [f]: contains })) })
  }
  return {
    ...(q.category && { category: q.category }),
    ...(q.status && { status: { in: q.status } }),
    ...(q.region && { region: q.region }),
    ...(q.constituency && { constituency: q.constituency }),
    ...(q.district && { districtKey: districtKey(q.district) }),
    AND: and,
  }
}

export async function list(q: IssueListQuery, viewer?: User) {
  const where = listWhere(q, viewer)
  return prisma.$transaction([
    prisma.issue.findMany({ where, include: include(viewer?.id), orderBy: ORDER[q.sort], ...paging(q) }),
    prisma.issue.count({ where }),
  ])
}

export const trending = (viewer?: User) =>
  prisma.issue.findMany({ include: include(viewer?.id), orderBy: ORDER.most_upvoted, take: LIMITS.trending })

export const MAP_LIMIT = 2000
export const forMap = (where: Prisma.IssueWhereInput) =>
  prisma.issue.findMany({
    where,
    select: { id: true, title: true, category: true, status: true, latitude: true, longitude: true },
    orderBy: { createdAt: 'desc' },
    take: MAP_LIMIT,
  })

export async function countBy(field: 'status' | 'category', where: Prisma.IssueWhereInput = {}) {
  const rows = await prisma.issue.groupBy({ by: [field], where, _count: { _all: true } })
  return Object.fromEntries(rows.map((r) => [r[field], r._count._all]))
}

export const find = (id: string, viewerId?: string, db: Db = prisma) =>
  db.issue.findUnique({ where: { id }, include: include(viewerId) })

export const findDetail = (id: string, viewerId?: string) =>
  prisma.issue.findUnique({
    where: { id },
    include: {
      ...include(viewerId),
      agencyUpdates: { orderBy: { createdAt: 'desc' } },
      actions: { orderBy: { createdAt: 'desc' }, include: { user: { select: { displayName: true, role: true } } } },
    },
  })

export const create = (db: Db, data: Prisma.IssueUncheckedCreateInput) => db.issue.create({ data })
export const update = (db: Db, id: string, data: Prisma.IssueUncheckedUpdateInput) =>
  db.issue.update({ where: { id }, data })
export const remove = (id: string) => prisma.issue.delete({ where: { id } })
export const addAction = (db: Db, data: Prisma.IssueActionUncheckedCreateInput) => db.issueAction.create({ data })

/** Serialises votes and status changes on one issue; false when it no longer exists. */
export async function lock(db: Db, id: string): Promise<boolean> {
  const rows = await db.$queryRaw<unknown[]>`SELECT 1 FROM "Issue" WHERE "id" = ${id}::uuid FOR UPDATE`
  return rows.length > 0
}
export const removeVote = (db: Db, issueId: string, userId: string) => db.vote.deleteMany({ where: { issueId, userId } })
export const addVote = (db: Db, issueId: string, userId: string) => db.vote.create({ data: { issueId, userId } })
export const countVotes = (db: Db, issueId: string) => db.vote.count({ where: { issueId } })

const author = { user: { select: { displayName: true, photoFile: true } } }
export type CommentRow = Prisma.CommentGetPayload<{ include: typeof author }>
export const comments = (issueId: string, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.comment.findMany({ where: { issueId }, include: author, orderBy: { createdAt: 'asc' }, ...page }),
    prisma.comment.count({ where: { issueId } }),
  ])
export const findComment = (id: string) => prisma.comment.findUnique({ where: { id }, include: author })
export const createComment = (db: Db, data: Prisma.CommentUncheckedCreateInput) =>
  db.comment.create({ data, include: author })
export const editComment = (id: string, content: string) =>
  prisma.comment.update({ where: { id }, data: { content, editedAt: new Date() }, include: author })
export const removeComment = (id: string) => prisma.comment.delete({ where: { id } })

export const findAgencyUpdate = (issueId: string, id: string) =>
  prisma.agencyUpdate.findFirst({ where: { id, issueId } })
export const createAgencyUpdate = (data: Prisma.AgencyUpdateUncheckedCreateInput) => prisma.agencyUpdate.create({ data })
export const editAgencyUpdate = (id: string, data: Prisma.AgencyUpdateUncheckedUpdateInput) =>
  prisma.agencyUpdate.update({ where: { id }, data })
export const removeAgencyUpdate = (id: string) => prisma.agencyUpdate.delete({ where: { id } })

/** Approved officials whose registered scope covers the issue. */
export function responsibleOfficials(issue: {
  category: string
  region: string
  constituency: string
  districtKey: string | null
  constituencyKey: string | null
}) {
  const keys = [issue.districtKey, issue.constituencyKey].filter((k) => k !== null)
  return prisma.user.findMany({
    where: {
      officialApproved: true,
      status: 'active',
      OR: [
        { role: 'mp', constituency: issue.constituency },
        { role: 'regional_minister', region: issue.region },
        { role: 'cabinet_minister', issueCategories: { hasSome: [issue.category, capitalise(issue.category)] } },
        { role: 'local_assembly', districtKey: { in: keys }, OR: [{ region: null }, { region: issue.region }] },
      ],
    },
    select: { id: true },
  })
}
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
