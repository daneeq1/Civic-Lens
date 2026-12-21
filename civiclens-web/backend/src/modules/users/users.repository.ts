import { prisma, type Db } from '../../database/prisma'
import type { Prisma } from '../../generated/prisma/client'

export const updateUser = (id: string, data: Prisma.UserUpdateInput) => prisma.user.update({ where: { id }, data })

export const countAdmins = (db: Db = prisma) =>
  db.user.count({ where: { role: 'admin', officialApproved: true, status: 'active' } })

export const removeUser = (db: Db, id: string) => db.user.delete({ where: { id } })

export const listSessions = (userId: string) =>
  prisma.session.findMany({
    where: { userId, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: 'desc' },
    select: { id: true, ipAddress: true, userAgent: true, createdAt: true, lastSeenAt: true },
  })
export const endSession = (userId: string, id: string) => prisma.session.deleteMany({ where: { userId, id } })

export const listActivity = (userId: string, page: { skip: number; take: number }) =>
  prisma.$transaction([
    prisma.auditLog.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, ...page }),
    prisma.auditLog.count({ where: { userId } }),
  ])

/** Everything stored about one person, without secrets such as password hashes. */
export async function collectPersonalData(userId: string) {
  const where = { userId }
  const own = { authorId: userId }
  const [
    issues, comments, votes, topics, replies, serviceRequests, points, badges, quizAttempts, notifications,
    verifications, activity, agencyReports,
  ] = await Promise.all([
    prisma.issue.findMany({ where: { reporterId: userId }, include: { images: { select: { file: true } } } }),
    prisma.comment.findMany({ where }),
    prisma.vote.findMany({ where }),
    prisma.topic.findMany({ where: own }),
    prisma.reply.findMany({ where: own }),
    prisma.serviceRequest.findMany({ where: { requesterId: userId }, include: { events: true } }),
    prisma.pointEntry.findMany({ where }),
    prisma.userBadge.findMany({ where }),
    prisma.quizAttempt.findMany({ where }),
    prisma.notification.findMany({ where }),
    prisma.verification.findMany({
      where,
      select: { status: true, cardHint: true, dateOfBirth: true, phoneNumber: true, reason: true, submittedAt: true, reviewedAt: true },
    }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, take: 5000 }),
    // Officers' names and the stored file names stay out: the reporter gets their own words and dates.
    prisma.agencyReport.findMany({
      where: { reporterId: userId },
      omit: { reporterId: true },
      include: {
        evidence: { select: { kind: true, mimeType: true, size: true, createdAt: true } },
        messages: { select: { fromReporter: true, body: true, createdAt: true } },
        events: { select: { kind: true, status: true, note: true, createdAt: true } },
      },
    }),
  ])
  return {
    issues, comments, votes, topics, replies, serviceRequests, points, badges, quizAttempts, notifications,
    verifications, activity, agencyReports,
  }
}
