import { z } from 'zod'
import { AGENCY_STATUSES, ISSUE_CATEGORIES, ISSUE_STATUSES, LIMITS, isWithinGhana } from '../domain/constants'
import { getRegionForConstituency, normalizeRegion } from '../domain/geo'
import { DEPARTMENT_CODES, type DepartmentCode } from '../domain/workflow'
import { clearableDay, clearableEmail, clearableText, optionalText, pageQuery } from './common'

const lower = (v: unknown) => (typeof v === 'string' ? v.toLowerCase() : v)
const regionParam = z
  .string()
  .max(60)
  .transform((v) => normalizeRegion(v) ?? undefined)

export const createIssueSchema = z
  .object({
    category: z.preprocess(lower, z.enum(ISSUE_CATEGORIES, { error: 'Please select a category' })),
    title: z
      .string()
      .trim()
      .min(1, 'Please enter a title')
      .min(LIMITS.minTitle, `Title must be at least ${LIMITS.minTitle} characters`)
      .max(LIMITS.maxTitle, `Title must be at most ${LIMITS.maxTitle} characters`),
    description: z
      .string()
      .trim()
      .min(1, 'Please enter a description')
      .min(LIMITS.minDescription, `Description must be at least ${LIMITS.minDescription} characters`)
      .max(LIMITS.maxDescription, `Description must be at most ${LIMITS.maxDescription} characters`),
    region: z
      .string({ error: 'Please select a region' })
      .refine((v) => normalizeRegion(v) !== null, 'Please select a region')
      .transform((v) => normalizeRegion(v)!),
    constituency: z.string({ error: 'Please select a constituency' }).min(1, 'Please select a constituency'),
    latitude: z.coerce.number({ error: 'Location is required' }).min(-90).max(90),
    longitude: z.coerce.number({ error: 'Location is required' }).min(-180).max(180),
    address: optionalText(300),
    district: optionalText(100),
    isAnonymous: z.preprocess((v) => v === true || v === 'true', z.boolean()),
  })
  .superRefine((v, ctx) => {
    if (getRegionForConstituency(v.constituency) !== v.region) {
      ctx.addIssue({ code: 'custom', path: ['constituency'], message: 'Please select a constituency' })
    }
    if (!isWithinGhana(v.latitude, v.longitude)) {
      ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'The location must be in Ghana' })
    }
  })
export type CreateIssueInput = z.input<typeof createIssueSchema>
export type CreateIssueData = z.output<typeof createIssueSchema>

export const ISSUE_SORTS = ['newest', 'oldest', 'most_upvoted', 'most_discussed'] as const
export type IssueSort = (typeof ISSUE_SORTS)[number]

export const issueListQuery = pageQuery.extend({
  category: z.preprocess(lower, z.enum(ISSUE_CATEGORIES)).optional(),
  /** One status, or several separated by commas: the "Submitted" tab also shows acknowledged issues. */
  status: z
    .preprocess((v) => (typeof v === 'string' ? v.toLowerCase().split(',') : v), z.array(z.enum(ISSUE_STATUSES)).min(1))
    .optional(),
  region: regionParam.optional(),
  constituency: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(ISSUE_SORTS).default('newest'),
  /** "mine": reported by me. "assigned": inside my official scope. */
  scope: z.enum(['all', 'mine', 'assigned']).default('all'),
})
export type IssueListQuery = z.output<typeof issueListQuery>

export const mapQuery = issueListQuery.pick({ category: true, status: true, region: true })

export const updateStatusSchema = z
  .object({
    status: z.enum(ISSUE_STATUSES),
    resolutionNotes: clearableText(2000),
    assignedTo: clearableText(100),
    department: z.enum(DEPARTMENT_CODES as [DepartmentCode, ...DepartmentCode[]]).optional(),
  })
export type UpdateStatusInput = z.input<typeof updateStatusSchema>

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Please write a comment')
    .max(LIMITS.maxComment, `Comments can be at most ${LIMITS.maxComment} characters`),
})

const agencyFields = z.object({
  agencyName: z.string().trim().min(2, 'Please enter the agency name').max(120),
  status: z.enum(AGENCY_STATUSES),
  message: z.string().trim().min(3, 'Please describe the progress made').max(2000),
  contactPerson: clearableText(100),
  contactPhone: clearableText(30),
  contactEmail: clearableEmail,
  /** Fraction from 0 to 1, as in the original model. */
  completion: z.coerce.number().min(0).max(1).optional(),
  estimatedCompletionDate: clearableDay,
})
export const agencyUpdateSchema = agencyFields
export const agencyUpdatePatchSchema = agencyFields.partial()
export type AgencyUpdateInput = z.input<typeof agencyUpdateSchema>
