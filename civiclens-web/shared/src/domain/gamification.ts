/** Ported from lib/core/services/gamification_service.dart. */
import badgesJson from '../data/badges.json'
import modulesJson from '../data/education-modules.json'

export interface Badge {
  name: string
  description: string
  code: string
  points: number
}
export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  category: string
}
export interface EducationModule {
  id: string
  title: string
  description: string
  category: string
  content: string[]
  points: number
  iconName: string
  quiz: QuizQuestion[]
}

export const BADGES: readonly Badge[] = badgesJson
/** Contains the answers: used by the server only, never sent to browsers as is. */
export const EDUCATION_MODULES: readonly EducationModule[] = modulesJson

const LEVEL_STARTS = [0, 100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000]
const LEVEL_THRESHOLDS = [100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000, 15000]
const LEVEL_TITLES = [
  'Newcomer', 'Participant', 'Contributor', 'Advocate', 'Influencer',
  'Leader', 'Champion', 'Expert', 'Master', 'Civic Legend',
]

export function levelFor(points: number): number {
  return LEVEL_STARTS.filter((start) => points >= start).length
}

export function levelTitle(level: number): string {
  return LEVEL_TITLES[level - 1] ?? LEVEL_TITLES[0]!
}

/**
 * Kept exactly as in the Flutter app, which indexes the table with `level`
 * rather than `level - 1` and so quotes the threshold after the next one
 * (0 points -> 300, although level 2 starts at 100). See docs/MIGRATION_REPORT.md.
 */
export function pointsToNextLevel(points: number): number {
  const level = levelFor(points)
  return level >= 10 ? 0 : LEVEL_THRESHOLDS[level]! - points
}

/** Bar that agrees with pointsToNextLevel (the Flutter bar was fixed at 60%). */
export function levelProgress(points: number): number {
  const level = levelFor(points)
  return level >= 10 ? 1 : points / LEVEL_THRESHOLDS[level]!
}

export const QUIZ_MAX_POINTS = 50
export function quizPoints(correct: number, total: number): number {
  return Math.round((((correct / total) * 100) / 100) * QUIZ_MAX_POINTS)
}

/** Points shown for these actions in the Flutter "Recent Activity" list. */
export const ACTION_POINTS = { report: 10, vote: 2 } as const

export interface BadgeProgress {
  reportCount: number
  voteCount: number
  commentCount: number
  isVerified: boolean
  perfectQuizzes?: number
  completedModules?: number
  quizzesTaken?: number
  streak?: number
  earlyAdopter?: boolean
}

/** Badge codes the user qualifies for, in the order the original awards them. */
export function earnedBadgeCodes(p: BadgeProgress): string[] {
  const rules: [string, boolean][] = [
    ['first_report', p.reportCount >= 1],
    ['ten_reports', p.reportCount >= 10],
    ['fifty_reports', p.reportCount >= 50],
    ['hundred_reports', p.reportCount >= 100],
    ['first_comment', p.commentCount >= 1],
    ['helpful', p.voteCount >= 10],
    ['influencer', p.voteCount >= 50],
    ['verified', p.isVerified],
    ['quiz_first', (p.quizzesTaken ?? 0) >= 1],
    ['quiz_master', (p.perfectQuizzes ?? 0) >= 5],
    ['scholar', (p.completedModules ?? 0) >= EDUCATION_MODULES.length],
    ['early', p.earlyAdopter ?? false],
    ['streak_7', (p.streak ?? 0) >= 7],
    ['streak_30', (p.streak ?? 0) >= 30],
  ]
  return rules.filter(([, earned]) => earned).map(([code]) => code)
}

const DAY_MS = 86_400_000
const dayNumber = (d: Date) => Math.floor(d.getTime() / DAY_MS)

/** Ghana observes UTC all year, so calendar days are UTC days. */
export function nextStreak(current: number, lastActivity: Date | null, now: Date): number {
  if (!lastActivity) return 1
  const difference = dayNumber(now) - dayNumber(lastActivity)
  if (difference === 1) return current + 1
  return difference > 1 ? 1 : current
}

export interface ChallengeDefinition {
  id: string
  title: string
  description: string
  target: number
  points: number
  metric: 'reports' | 'votes' | 'photoReports'
  windowDays: number
}

export const CHALLENGES: readonly ChallengeDefinition[] = [
  { id: 'ch_weekly_report', title: 'Weekly Reporter', description: 'Report 3 issues this week', target: 3, points: 30, metric: 'reports', windowDays: 7 },
  { id: 'ch_community_voter', title: 'Community Voter', description: 'Vote on 5 issues today', target: 5, points: 15, metric: 'votes', windowDays: 1 },
  { id: 'ch_first_photo', title: 'Photojournalist', description: 'Add photos to 2 issue reports', target: 2, points: 20, metric: 'photoReports', windowDays: 3 },
]

/** Fixed windows; weekly ones start on Monday (day 4 of the Unix epoch). */
export function challengeWindow(windowDays: number, now: Date): { start: Date; end: Date } {
  const offset = windowDays === 7 ? 4 : 0
  const startDay = Math.floor((dayNumber(now) - offset) / windowDays) * windowDays + offset
  return { start: new Date(startDay * DAY_MS), end: new Date((startDay + windowDays) * DAY_MS) }
}
