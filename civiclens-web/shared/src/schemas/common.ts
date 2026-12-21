import { z } from 'zod'
import { LIMITS } from '../domain/constants'

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(LIMITS.maxPageSize).default(LIMITS.defaultPageSize),
})

export interface PageMeta {
  total: number
  page: number
  limit: number
  pages: number
}

export interface ApiSuccess<T> {
  success: true
  data: T
  meta?: PageMeta
}
export interface ApiFailure {
  success: false
  error: { code: string; message: string; fields?: Record<string, string> }
}
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

/** For editing: an empty input or null removes the stored text, a missing one leaves it as it is. */
export const clearableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .nullish()
    .transform((v) => (v === undefined ? undefined : v || null))
const emptied = z.literal('').transform(() => null)
export const clearableEmail = z.union([emptied, z.null(), z.email('Please enter a valid email')]).optional()
export const clearableDay = z.union([emptied, z.null(), z.iso.date('Use the format YYYY-MM-DD')]).optional()

/** Empty inputs arrive as '' from HTML forms; treat them as absent. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined))
