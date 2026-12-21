import { z } from 'zod'
import {
  AGENCIES, AGENCY_INFO, AGENCY_PLACE_KINDS, AGENCY_REPORT_STATUSES, categoriesFor, type Agency,
} from '../domain/agencyReports'
import { isWithinGhana } from '../domain/constants'
import { normalizeRegion } from '../domain/geo'
import { optionalText, pageQuery } from './common'

/** Leave a little room for a phone clock that runs ahead. */
const CLOCK_SKEW_MS = 5 * 60_000
const OLDEST_INCIDENT_YEARS = 10
const flag = z.preprocess((v) => v === true || v === 'true', z.boolean())
const blankToUndefined = (v: unknown) => (v === '' || v === null ? undefined : v)
const coordinate = (min: number, max: number) =>
  z.preprocess(blankToUndefined, z.coerce.number().min(min).max(max).optional())
const regionField = z
  .string()
  .optional()
  .refine((v) => !v || normalizeRegion(v) !== null, 'Please select a region')
  .transform((v) => normalizeRegion(v) ?? undefined)

export const AGENCY_DESCRIPTION = { min: 30, max: 5000 } as const

/** `now` is a parameter so the date rules can be tested; the server passes the real time. */
export function createAgencyReportSchema(now: Date = new Date()) {
  const latest = new Date(now.getTime() + CLOCK_SKEW_MS)
  const earliest = new Date(now)
  earliest.setUTCFullYear(earliest.getUTCFullYear() - OLDEST_INCIDENT_YEARS)
  return z
    .object({
      agency: z.enum(AGENCIES, { error: 'Please choose an agency' }),
      category: z.string({ error: 'Please select a category' }).min(1, 'Please select a category').max(40),
      description: z
        .string({ error: 'Please describe what happened' })
        .trim()
        .min(1, 'Please describe what happened')
        .min(AGENCY_DESCRIPTION.min, `Please give at least ${AGENCY_DESCRIPTION.min} characters about what happened`)
        .max(AGENCY_DESCRIPTION.max, `Please keep it under ${AGENCY_DESCRIPTION.max} characters`),
      incidentAt: z.coerce
        .date({ error: 'Please enter when it happened' })
        .refine((d) => d <= latest, 'The incident time cannot be in the future')
        .refine((d) => d >= earliest, `Reports can cover the last ${OLDEST_INCIDENT_YEARS} years`),
      latitude: coordinate(-90, 90),
      longitude: coordinate(-180, 180),
      address: optionalText(300),
      region: regionField,
      placeId: z.preprocess(blankToUndefined, z.uuid('Please choose a place from the list').optional()),
      isAnonymous: flag,
      confirmFacts: z.preprocess(
        (v) => v === true || v === 'true',
        z.literal(true, { error: 'Please confirm that your report describes a specific incident' }),
      ),
    })
    .superRefine((v, ctx) => {
      if (!categoriesFor(v.agency).some((c) => c.key === v.category)) {
        ctx.addIssue({ code: 'custom', path: ['category'], message: 'Please select a category' })
      }
      const hasLat = v.latitude !== undefined
      if (hasLat !== (v.longitude !== undefined)) {
        ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'Please give the full location or none' })
      } else if (hasLat && !isWithinGhana(v.latitude!, v.longitude!)) {
        ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'The location must be in Ghana' })
      }
    })
}
export type CreateAgencyReportInput = z.input<ReturnType<typeof createAgencyReportSchema>>
export type CreateAgencyReportData = z.output<ReturnType<typeof createAgencyReportSchema>>

export const agencyMessageSchema = z.object({
  body: z.string().trim().min(1, 'Please write a message').max(2000, 'Please keep it under 2000 characters'),
})
export type AgencyMessageInput = z.input<typeof agencyMessageSchema>

export const agencyReportStatusSchema = z
  .object({
    status: z.enum(AGENCY_REPORT_STATUSES, { error: 'Please choose a status' }),
    note: optionalText(1000),
  })
  .superRefine((v, ctx) => {
    if (v.status === 'closed' && !v.note) {
      ctx.addIssue({ code: 'custom', path: ['note'], message: 'Please tell the reporter why the report is closed' })
    }
  })
export type AgencyReportStatusInput = z.input<typeof agencyReportStatusSchema>

export const revealIdentitySchema = z.object({
  reason: z
    .string()
    .trim()
    .min(20, 'Please give the legal reason, such as the court order or request reference')
    .max(500, 'Please keep it under 500 characters'),
})
export type RevealIdentityInput = z.input<typeof revealIdentitySchema>

export const agencyPlaceSchema = z
  .object({
    agency: z.enum(AGENCIES),
    kind: z.enum(AGENCY_PLACE_KINDS),
    name: z.string().trim().min(2, 'Please enter the name').max(120),
    region: z
      .string({ error: 'Please select a region' })
      .refine((v) => normalizeRegion(v) !== null, 'Please select a region')
      .transform((v) => normalizeRegion(v)!),
    address: optionalText(200),
    active: z.boolean().default(true),
  })
  .superRefine((v, ctx) => {
    if (!AGENCY_INFO[v.agency].placeKinds.includes(v.kind)) {
      ctx.addIssue({ code: 'custom', path: ['kind'], message: 'This kind of place does not belong to the agency' })
    }
  })
export type AgencyPlaceInput = z.input<typeof agencyPlaceSchema>

export const agencyPlaceUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Please enter the name').max(120).optional(),
  address: z.string().trim().max(200).nullish().transform((v) => (v === undefined ? undefined : v || null)),
  active: z.boolean().optional(),
})

export const agencyPlaceQuery = z.object({
  agency: z.enum(AGENCIES),
  region: z.string().max(60).optional().transform((v) => normalizeRegion(v) ?? undefined),
  all: flag.optional(),
})

export const agencyReportListQuery = pageQuery.extend({
  agency: z.enum(AGENCIES).optional(),
  status: z.enum(AGENCY_REPORT_STATUSES).optional(),
  category: z.string().max(40).optional(),
  escalated: flag.optional(),
  q: z.string().trim().max(30).optional(),
})
export type AgencyReportListQuery = z.input<typeof agencyReportListQuery>

export function isAgency(value: string): value is Agency {
  return (AGENCIES as readonly string[]).includes(value)
}
