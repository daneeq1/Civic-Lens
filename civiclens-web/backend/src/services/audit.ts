import type { AuditEvent } from '@civiclens/shared'
import { logger } from '../config/logger'
import { prisma } from '../database/prisma'
import type { AuditSeverity } from '../generated/prisma/client'
import type { RequestContext } from '../utils/http'

export interface AuditInput {
  event: AuditEvent
  description: string
  userId?: string | null
  severity?: AuditSeverity
}

/** For actions that would name an anonymous reporter: no person, address or browser. */
export const NOBODY: RequestContext = { ipAddress: null, userAgent: null }

/** The action has already happened, so a failure here is reported but does not undo it. */
export async function audit(ctx: RequestContext, input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({ data: { ...ctx, ...input } })
  } catch (error) {
    logger.error({ err: error, audit: input }, 'Could not write the audit log')
  }
}
