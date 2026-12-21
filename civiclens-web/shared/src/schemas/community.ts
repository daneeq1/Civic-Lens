import { z } from 'zod'
import { CIVIC_SERVICES, SERVICE_STATUSES } from '../domain/services'
import { clearableDay, clearableText, optionalText, pageQuery } from './common'

export const FORUM_CATEGORIES = ['General', 'Infrastructure', 'Sanitation', 'Safety', 'Education'] as const

export const createTopicSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
  category: z.enum(FORUM_CATEGORIES, { error: 'Please select a category' }),
  body: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  tags: z
    .array(z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,24}$/, 'Tags may use letters, digits and dashes'))
    .max(5, 'Use at most 5 tags')
    .default([]),
})
export type CreateTopicInput = z.input<typeof createTopicSchema>

export const topicListQuery = pageQuery.extend({
  filter: z.enum(['all', 'district', 'following']).default('all'),
  q: z.string().trim().max(100).optional(),
  category: z.enum(FORUM_CATEGORIES).optional(),
})
export const replySchema = z.object({
  content: z.string().trim().min(1, 'Please write a reply').max(2000),
  parentId: z.uuid().optional(),
})

const SERVICE_CODES = CIVIC_SERVICES.map((s) => s.code) as [string, ...string[]]
export const createServiceRequestSchema = z.object({
  serviceCode: z.enum(SERVICE_CODES, { error: 'Please select a service type' }),
  description: z.string().trim().min(10, 'Please describe your request (at least 10 characters)').max(2000),
})
export const serviceRequestQuery = pageQuery.extend({
  status: z.enum(SERVICE_STATUSES).optional(),
  scope: z.enum(['mine', 'all']).default('mine'),
})
export const updateServiceRequestSchema = z.object({
  status: z.enum(SERVICE_STATUSES).optional(),
  assignedTo: clearableText(100),
  estimatedCompletion: clearableDay,
  note: optionalText(1000),
})
export const serviceMessageSchema = z.object({
  message: z.string().trim().min(1, 'Please write a message').max(1000),
})

export const submitQuizSchema = z.object({
  answers: z.array(z.number().int().min(0).max(20)).min(1).max(50),
})

export const ANALYTICS_PERIODS = ['today', 'week', 'month', 'year'] as const
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number]
export const PERIOD_LABELS: Record<AnalyticsPeriod, string> = {
  today: 'Today',
  week: 'This Week',
  month: 'This Month',
  year: 'This Year',
}
export const analyticsQuery = z.object({ period: z.enum(ANALYTICS_PERIODS).default('month') })
