import { createApp } from './app'
import { env } from './config/env'
import { logger } from './config/logger'
import { prisma } from './database/prisma'
import { canSendMail } from './services/mailer'

const SHUTDOWN_MS = 10_000

const server = createApp().listen(env.PORT, env.HOST, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'Could not start the server')
    process.exit(1)
  }
  logger.info(`CivicLens API listening on http://${env.HOST}:${env.PORT}`)
  if (!canSendMail) logger.warn('SMTP_URL is not set: password reset e-mails cannot be sent')
})

function shutdown(signal: string): void {
  logger.info(`${signal} received, shutting down`)
  setTimeout(() => process.exit(1), SHUTDOWN_MS).unref()
  server.close(() => void prisma.$disconnect().then(() => process.exit(0)))
  server.closeIdleConnections()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
