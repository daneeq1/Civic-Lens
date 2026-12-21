/** Deletes expired sessions and reset links, and old log entries. Run daily: npm run purge -w backend */
import { prisma } from '../src/database/prisma'
import { DAY_MS } from '../src/utils/dates'

const AUDIT_DAYS = 365
const NOTIFICATION_DAYS = 90

async function main(): Promise<void> {
  const now = Date.now()
  const before = (days: number) => ({ lt: new Date(now - days * DAY_MS) })
  const [sessions, links, audit, notifications] = await prisma.$transaction([
    prisma.session.deleteMany({ where: { expiresAt: before(0) } }),
    prisma.passwordResetToken.deleteMany({ where: { expiresAt: before(0) } }),
    prisma.auditLog.deleteMany({ where: { createdAt: before(AUDIT_DAYS) } }),
    prisma.notification.deleteMany({ where: { readAt: { not: null }, createdAt: before(NOTIFICATION_DAYS) } }),
  ])
  console.log(
    `Deleted ${sessions.count} sessions, ${links.count} reset links, ${audit.count} audit entries, ${notifications.count} notifications.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
