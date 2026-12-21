import type { RequestHandler } from 'express'
import { rateLimit } from 'express-rate-limit'

const WINDOW_MS = 15 * 60_000
const EXPORTS = 30

/** Counts are kept in this process; see docs/KNOWN_LIMITATIONS.md before running several. */
export function limiter(limit: number, options: { writesOnly?: boolean } = {}): RequestHandler {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (req) => !!options.writesOnly && req.method === 'GET',
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts. Please wait a few minutes and try again.' },
      })
    },
  })
}

/** Files are built from whole tables, so they get a much lower limit than pages. */
export const exportLimiter = () => limiter(EXPORTS)
