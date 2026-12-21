import { Router, type RequestHandler } from 'express'
import { requireUser } from '../../middleware/session'
import * as c from './verification.controller'

export function verificationRoutes(attempts: RequestHandler): Router {
  return Router().use(requireUser).get('/', c.status).post('/', attempts, c.submit)
}
