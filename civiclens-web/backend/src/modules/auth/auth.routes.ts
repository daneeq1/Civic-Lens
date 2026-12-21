import { Router, type RequestHandler } from 'express'
import { requireUser } from '../../middleware/session'
import * as c from './auth.controller'

export function authRoutes(attempts: RequestHandler): Router {
  return Router()
    .get('/session', c.session)
    .post('/register', attempts, c.register)
    .post('/login', attempts, c.login)
    .post('/logout', c.logout)
    .post('/forgot-password', attempts, c.forgotPassword)
    .post('/reset-password', attempts, c.resetPassword)
    .post('/change-password', requireUser, attempts, c.changePassword)
}
