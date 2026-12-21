import type { ErrorRequestHandler, RequestHandler } from 'express'
import { MulterError } from 'multer'
import { ZodError } from 'zod'
import { LIMITS } from '@civiclens/shared'
import { logger } from '../config/logger'
import { Prisma } from '../generated/prisma/client'
import { AppError, badRequest, conflict, notFound } from '../utils/errors'

export const unknownRoute: RequestHandler = (_req, _res, next) => next(notFound('Endpoint'))

function fromZod(error: ZodError): AppError {
  const fields = error.issues.reduce<Record<string, string>>((acc, issue) => {
    const path = issue.path.join('.') || '_'
    return path in acc ? acc : { ...acc, [path]: issue.message }
  }, {})
  return new AppError(400, 'VALIDATION', Object.values(fields)[0] ?? 'Please check the form', fields)
}

const MULTER_MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: `Each photo must be smaller than ${LIMITS.maxImageSizeMB} MB`,
  LIMIT_FILE_COUNT: `You can add up to ${LIMITS.maxImagesPerIssue} photos`,
  LIMIT_UNEXPECTED_FILE: `You can add up to ${LIMITS.maxImagesPerIssue} photos`,
}

function toAppError(error: unknown): AppError | null {
  if (error instanceof AppError) return error
  if (error instanceof ZodError) return fromZod(error)
  if (error instanceof MulterError) return badRequest(MULTER_MESSAGES[error.code] ?? 'The upload was not accepted')
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') return notFound('Item')
    if (error.code === 'P2002') return conflict('This already exists')
    if (error.code === 'P2003') return notFound('Item')
  }
  // body-parser errors: malformed JSON, body too large
  if (error instanceof Error && 'status' in error && typeof error.status === 'number' && error.status < 500) {
    return new AppError(error.status, 'BAD_REQUEST', 'The request could not be read')
  }
  return null
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error)
  const known = toAppError(error)
  if (!known) (req.log ?? logger).error({ err: error }, 'Unhandled error')
  const { status, code, message, fields } =
    known ?? new AppError(500, 'INTERNAL', 'Something went wrong. Please try again.')
  res.status(status).json({ success: false, error: { code, message, ...(fields && { fields }) } })
}
