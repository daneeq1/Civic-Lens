import type { Request, Response } from 'express'
import {
  changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema,
} from '@civiclens/shared'
import { logger } from '../../config/logger'
import { clearSessionCookie, currentUser, setSessionCookie } from '../../middleware/session'
import { contextOf, ok } from '../../utils/http'
import { toUserDto } from '../users/users.mapper'
import * as service from './auth.service'

export async function register(req: Request, res: Response) {
  const { user, token } = await service.register(registerSchema.parse(req.body), contextOf(req))
  setSessionCookie(res, token)
  ok(res, toUserDto(user), { status: 201 })
}

export async function login(req: Request, res: Response) {
  const { user, token } = await service.login(loginSchema.parse(req.body), contextOf(req))
  setSessionCookie(res, token)
  ok(res, toUserDto(user))
}

export async function logout(req: Request, res: Response) {
  if (req.user && req.sessionId) await service.logout(req.user, req.sessionId, contextOf(req))
  clearSessionCookie(res)
  ok(res, null)
}

/** "Not signed in" is a normal answer here, not an error. */
export function session(req: Request, res: Response) {
  ok(res, req.user ? toUserDto(req.user) : null)
}

export function forgotPassword(req: Request, res: Response) {
  const { email } = forgotPasswordSchema.parse(req.body)
  ok(res, null)
  service.requestReset(email).catch((err: unknown) => logger.error({ err }, 'Password reset request failed'))
}

export async function resetPassword(req: Request, res: Response) {
  const { token, password } = resetPasswordSchema.parse(req.body)
  await service.resetPassword(token, password, contextOf(req))
  ok(res, null)
}

export async function changePassword(req: Request, res: Response) {
  const input = changePasswordSchema.parse(req.body)
  await service.changePassword(currentUser(req), req.sessionId!, input, contextOf(req))
  ok(res, null)
}
