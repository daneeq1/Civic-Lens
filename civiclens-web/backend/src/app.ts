import { existsSync } from 'node:fs'
import { join } from 'node:path'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express, { type Express } from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { allowedOrigins, env, isProduction } from './config/env'
import { logger } from './config/logger'
import { errorHandler, unknownRoute } from './middleware/errors'
import { limiter } from './middleware/rateLimit'
import { csrfProtection, loadSession, requireUser } from './middleware/session'
import { apiRoutes } from './routes'

const contentSecurityPolicy = {
  useDefaults: false,
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    // Leaflet and Recharts position elements with inline styles.
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:', env.MAP_TILE_ORIGIN],
    fontSrc: ["'self'", 'data:'],
    connectSrc: ["'self'"],
    objectSrc: ["'none'"],
    frameAncestors: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    ...(isProduction && { upgradeInsecureRequests: [] }),
  },
}

export interface Limits {
  api: number
  auth: number
  write: number
}

function serveFrontend(app: Express, directory: string): void {
  // Only these names contain a content hash. A missing one must be a 404, not the index page.
  app.use('/assets', express.static(join(directory, 'assets'), { maxAge: '1y', immutable: true, fallthrough: false }))
  app.use(express.static(directory, { index: false, maxAge: '1h', redirect: false }))
  app.get('/{*path}', (_req, res) => {
    res.set('Cache-Control', 'no-cache').sendFile(join(directory, 'index.html'))
  })
}

export function createApp(
  limits: Limits = { api: env.RATE_LIMIT_API, auth: env.RATE_LIMIT_AUTH, write: env.RATE_LIMIT_WRITE },
): Express {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', env.TRUST_PROXY ?? 0)
  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url?.startsWith('/api/v1/health') ?? false },
      // Query strings may hold search terms, so only the path is logged.
      serializers: { req: (req) => ({ id: req.id, method: req.method, path: String(req.url).split('?')[0] }) },
    }),
  )
  app.use(
    helmet({
      contentSecurityPolicy,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: isProduction && { maxAge: 31_536_000, includeSubDomains: true },
    }),
  )
  app.use((_req, res, next) => {
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)')
    next()
  })
  app.use(cors({ origin: [...allowedOrigins], credentials: true, exposedHeaders: ['Content-Disposition'] }))
  app.use(compression())
  app.use(cookieParser())

  app.use(
    '/uploads',
    loadSession,
    requireUser,
    express.static(env.UPLOAD_DIR, {
      index: false,
      fallthrough: false,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'private, max-age=31536000, immutable')
        // Also for a website on another subdomain (VITE_API_URL); other sites still cannot embed the photos.
        res.setHeader('Cross-Origin-Resource-Policy', 'same-site')
      },
    }),
  )
  app.use(
    '/api/v1',
    limiter(limits.api),
    limiter(limits.write, { writesOnly: true }),
    (_req, res, next) => {
      res.set('Cache-Control', 'no-store')
      next()
    },
    csrfProtection(allowedOrigins),
    express.json({ limit: '100kb' }),
    loadSession,
    apiRoutes(limits.auth),
  )
  app.use('/api', unknownRoute)
  if (env.FRONTEND_DIR && existsSync(env.FRONTEND_DIR)) serveFrontend(app, env.FRONTEND_DIR)
  app.use(unknownRoute)
  app.use(errorHandler)
  return app
}
