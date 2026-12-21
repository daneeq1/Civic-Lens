import { createTransport } from 'nodemailer'
import { APP_NAME } from '@civiclens/shared'
import { env } from '../config/env'
import { logger } from '../config/logger'

const transport = env.SMTP_URL ? createTransport(env.SMTP_URL) : null
export const canSendMail = transport !== null

export interface Mail {
  to: string
  subject: string
  text: string
}

/** Delivery problems must not fail the request that caused the message. */
export async function sendMail(mail: Mail): Promise<void> {
  if (!transport) {
    // The text may contain a reset link, so it is only ever shown on a developer's machine.
    if (env.NODE_ENV === 'development') logger.info(`E-mail is not configured. Message:\n${mail.text}`)
    else logger.warn({ subject: mail.subject }, 'E-mail is not configured; message not sent')
    return
  }
  try {
    await transport.sendMail({ from: env.MAIL_FROM, ...mail, subject: `${APP_NAME}: ${mail.subject}` })
  } catch (error) {
    logger.error({ err: error, subject: mail.subject }, 'Could not send an e-mail')
  }
}
