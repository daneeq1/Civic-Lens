import { Router } from 'express'
import { requireUser } from '../../middleware/session'
import * as c from './civic.controller'

export function civicRoutes(): Router {
  return Router()
    .use(requireUser)
    .get('/progress', c.progress)
    .get('/challenges', c.challenges)
    .get('/leaderboard', c.leaderboard)
    .get('/modules', c.modules)
    .get('/modules/:moduleId', c.moduleById)
    .post('/modules/:moduleId/quiz', c.submitQuiz)
}
