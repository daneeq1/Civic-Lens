import { DEFAULT_PREFERENCES, preferencesSchema, type Preferences } from '@civiclens/shared'
import { env } from '../config/env'
import { logger } from '../config/logger'
import { prisma } from '../database/prisma'
import { canSendMail, sendMail } from './mailer'

export interface Message {
  title: string
  body: string
  /** Path inside the website. */
  link?: string
}

export function readPreferences(stored: unknown): Preferences {
  const parsed = preferencesSchema.safeParse(stored)
  return { ...DEFAULT_PREFERENCES, ...(parsed.success ? parsed.data : {}) }
}

/** Tells people about something that already happened; never fails the request. */
export async function notify(userIds: readonly (string | null)[], message: Message): Promise<void> {
  const ids = [...new Set(userIds.filter((id) => id !== null))]
  if (ids.length === 0) return
  try {
    const users = await prisma.user.findMany({
      where: { id: { in: ids }, status: 'active' },
      select: { id: true, email: true, preferences: true },
    })
    const recipients = users
      .map((u) => ({ ...u, preferences: readPreferences(u.preferences) }))
      .filter((u) => u.preferences.notificationsEnabled)
    await prisma.notification.createMany({ data: recipients.map((u) => ({ userId: u.id, ...message })) })

    if (!canSendMail) return
    const text = `${message.body}${message.link ? `\n\n${env.APP_URL}${message.link}` : ''}`
    const byMail = recipients.filter((u) => u.preferences.emailNotifications)
    void Promise.all(byMail.map((u) => sendMail({ to: u.email, subject: message.title, text })))
  } catch (error) {
    logger.error({ err: error, title: message.title }, 'Could not notify people')
  }
}
