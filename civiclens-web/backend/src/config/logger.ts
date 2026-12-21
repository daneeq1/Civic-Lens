import pino from 'pino'
import { env, isProduction } from './env'

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.cookie',
      'req.headers.authorization',
      'res.headers["set-cookie"]',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.cardNumber',
    ],
    censor: '[redacted]',
  },
  ...(!isProduction && env.NODE_ENV !== 'test' && { transport: { target: 'pino-pretty' } }),
})
