import { resolve } from 'node:path'
import { z } from 'zod'

const optional = z
  .string()
  .optional()
  .transform((v) => v?.trim() || undefined)
const int = (fallback: number, min = 1) => z.coerce.number().int().min(min).default(fallback)
const flag = (fallback: 'true' | 'false') => z.enum(['true', 'false']).default(fallback).transform((v) => v === 'true')

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    HOST: z.string().default('127.0.0.1'),
    PORT: int(4000),
    DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgresql:// URL'),
    DATABASE_POOL_MAX: int(10),
    /** Public address of the website; used in e-mail links and the CSRF origin check. */
    APP_URL: z.url().transform((v) => new URL(v).origin),
    /** Extra browser origins, comma separated; only needed when the site is on another origin. */
    CORS_ORIGINS: z
      .string()
      .default('')
      .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
    /** Number of reverse proxies in front of the server. */
    TRUST_PROXY: z.coerce.number().int().min(0).optional(),
    COOKIE_SECURE: flag('true'),
    SESSION_DAYS: int(7),
    /** 32 random bytes as 64 hex characters; protects Ghana Card numbers awaiting review. */
    ENCRYPTION_KEY: z.string().regex(/^[0-9a-f]{64}$/i, 'must be 64 hex characters (openssl rand -hex 32)'),
    UPLOAD_DIR: z.string().default('uploads').transform((v) => resolve(v)),
    /** Police and immigration evidence. Never served as static files, so it must be outside UPLOAD_DIR. */
    EVIDENCE_DIR: z.string().default('private-evidence').transform((v) => resolve(v)),
    /** Built website to serve from this process; leave empty when nginx serves it. */
    FRONTEND_DIR: optional.transform((v) => (v ? resolve(v) : undefined)),
    MAP_TILE_ORIGIN: z.string().default('https://tile.openstreetmap.org'),
    SMTP_URL: optional,
    MAIL_FROM: z.string().default('CivicLens <no-reply@localhost>'),
    GEOCODER_URL: optional,
    GEOCODER_USER_AGENT: z.string().default('CivicLens-Web'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
    RATE_LIMIT_API: int(1000),
    RATE_LIMIT_AUTH: int(20),
    RATE_LIMIT_WRITE: int(120),
    /** People who join within 30 days of this date earn the Early Adopter badge. */
    PLATFORM_LAUNCH_DATE: optional.refine((v) => !v || !Number.isNaN(Date.parse(v)), 'must be a date'),
  })
  .superRefine((env, ctx) => {
    const inside = (dir: string | undefined, parent: string) => !!dir && (dir === parent || dir.startsWith(`${parent}/`))
    if (inside(env.EVIDENCE_DIR, env.UPLOAD_DIR) || inside(env.UPLOAD_DIR, env.EVIDENCE_DIR) || inside(env.EVIDENCE_DIR, env.FRONTEND_DIR ?? '\0')) {
      ctx.addIssue({ code: 'custom', path: ['EVIDENCE_DIR'], message: 'must be a folder of its own, outside UPLOAD_DIR and FRONTEND_DIR' })
    }
    if (env.NODE_ENV !== 'production') return
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    if (!env.COOKIE_SECURE) issue('COOKIE_SECURE', 'must be true in production')
    // Guessing wrong would give all visitors one shared rate limit.
    if (env.TRUST_PROXY === undefined) issue('TRUST_PROXY', 'must be set in production (1 behind nginx, 0 without a proxy)')
    if (!env.APP_URL.startsWith('https://')) issue('APP_URL', 'must use https in production')
  })

export type Env = z.output<typeof schema>

function load(): Env {
  const result = schema.safeParse({
    ...process.env,
    APP_URL: process.env.APP_URL ?? process.env.RENDER_EXTERNAL_URL,
  })
  if (result.success) return Object.freeze(result.data)
  // Names and reasons only: never print the values, which may be secrets.
  const problems = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')
  throw new Error(`Invalid configuration. See backend/.env.example.\n${problems}`)
}

export const env = load()
export const isProduction = env.NODE_ENV === 'production'
export const allowedOrigins: readonly string[] = [env.APP_URL, ...env.CORS_ORIGINS]
