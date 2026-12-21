import type { Request, Response } from 'express'
import { z } from 'zod'
import type { PageMeta } from '@civiclens/shared'
import { notFound } from './errors'

export function ok<T>(res: Response, data: T, options: { status?: number; meta?: PageMeta } = {}): void {
  res.status(options.status ?? 200).json({
    success: true,
    data,
    ...(options.meta && { meta: options.meta }),
  })
}

export interface Page {
  page: number
  limit: number
}
export const paging = ({ page, limit }: Page) => ({ skip: (page - 1) * limit, take: limit })
export const pageMeta = ({ page, limit }: Page, total: number): PageMeta => ({
  total,
  page,
  limit,
  pages: Math.max(1, Math.ceil(total / limit)),
})

/** A malformed id cannot exist, so it is a 404 rather than a database error. */
export function idParam(req: Request, name = 'id'): string {
  const result = z.uuid().safeParse(req.params[name])
  if (!result.success) throw notFound('Item')
  return result.data
}

export interface RequestContext {
  ipAddress: string | null
  userAgent: string | null
}
export function contextOf(req: Request): RequestContext {
  return { ipAddress: req.ip ?? null, userAgent: req.get('user-agent')?.slice(0, 300) ?? null }
}
