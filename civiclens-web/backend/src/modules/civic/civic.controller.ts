import type { Request, Response } from 'express'
import { submitQuizSchema } from '@civiclens/shared'
import { currentUser } from '../../middleware/session'
import { ok } from '../../utils/http'
import * as service from './civic.service'

export async function progress(req: Request, res: Response) {
  ok(res, await service.progress(currentUser(req).id))
}
export async function challenges(req: Request, res: Response) {
  ok(res, await service.challenges(currentUser(req).id))
}
export async function leaderboard(req: Request, res: Response) {
  ok(res, await service.leaderboard(currentUser(req).id))
}
export async function modules(req: Request, res: Response) {
  ok(res, await service.modules(currentUser(req).id))
}
export async function moduleById(req: Request, res: Response) {
  ok(res, await service.moduleById(currentUser(req).id, String(req.params.moduleId)))
}
export async function submitQuiz(req: Request, res: Response) {
  const { answers } = submitQuizSchema.parse(req.body)
  ok(res, await service.submitQuiz(currentUser(req), String(req.params.moduleId), answers))
}
