/** Rules and messages come from the Flutter login and registration screens. */
import { z } from 'zod'
import { LANGUAGE_CODES, type LanguageCode } from '../domain/i18n'
import { getRegionForConstituency, normalizeRegion } from '../domain/geo'
import { MINISTRY_NAMES } from '../domain/officials'
import { optionalText } from './common'

const email = z
  .string()
  .trim()
  .min(1, 'Please enter your email')
  .max(254, 'Please enter a valid email')
  .pipe(z.email('Please enter a valid email'))
  .transform((v) => v.toLowerCase())

const password = (min: number) =>
  z
    .string()
    .min(1, 'Please enter a password')
    .min(min, `Password must be at least ${min} characters`)
    .max(128, 'Password must be at most 128 characters')

const fullName = z
  .string()
  .trim()
  .min(1, 'Please enter your full name')
  .max(100, 'Name is too long')
  .refine((v) => v.split(/\s+/).length >= 2, 'Please enter your full name (first and last)')

const phone = z
  .string()
  .trim()
  .min(1, 'Please enter your phone number')
  .max(25, 'Please enter a valid phone number')
  .regex(/^[+\d][\d\s()-]{5,}$/, 'Please enter a valid phone number')

const optionalPhone = z.union([z.literal('').transform(() => undefined), phone]).optional()

const region = (message: string) =>
  z
    .string({ error: message })
    .min(1, message)
    .refine((v) => normalizeRegion(v) !== null, message)
    .transform((v) => normalizeRegion(v)!)

const optionalRegion = z
  .string()
  .optional()
  .refine((v) => !v || normalizeRegion(v) !== null, 'Please select a region')
  .transform((v) => normalizeRegion(v) ?? undefined)

const acceptedTerms = z.literal(true, { error: 'Please accept the terms and conditions' })

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Please enter your password').max(128),
})
export type LoginInput = z.infer<typeof loginSchema>

const citizen = z.object({
  role: z.literal('citizen'),
  displayName: fullName,
  email,
  phoneNumber: optionalPhone,
  region: optionalRegion,
  password: password(6),
  acceptedTerms,
})
const mp = z.object({
  role: z.literal('mp'),
  region: region('Please select a region'),
  constituency: z.string({ error: 'Please select a constituency' }).min(1, 'Please select a constituency'),
  displayName: fullName,
  email,
  phoneNumber: phone,
  password: password(8),
  acceptedTerms,
})
const regionalMinister = z.object({
  role: z.literal('regional_minister'),
  region: region('Please select your region'),
  displayName: fullName,
  email,
  phoneNumber: phone,
  password: password(8),
  acceptedTerms,
})
const cabinetMinister = z.object({
  role: z.literal('cabinet_minister'),
  ministry: z
    .string({ error: 'Please select your ministry' })
    .refine((v) => MINISTRY_NAMES.includes(v), 'Please select your ministry'),
  displayName: fullName,
  email,
  phoneNumber: phone,
  password: password(8),
  acceptedTerms,
})
export const ASSEMBLY_ROLES = [
  'Metropolitan Chief Executive (MCE)',
  'Municipal Chief Executive (MCE)',
  'District Chief Executive (DCE)',
  'Presiding Member',
  'Assembly Member',
  'District Coordinating Director',
] as const
const localAssembly = z.object({
  role: z.literal('local_assembly'),
  assemblyRole: z.enum(ASSEMBLY_ROLES, { error: 'Please select your role in the assembly' }),
  region: optionalRegion,
  district: z.string().trim().min(1, 'Please enter your district / assembly name').max(100),
  displayName: z.string().trim().min(1, 'Please enter your full name').max(100),
  email,
  phoneNumber: optionalPhone,
  password: password(6),
  acceptedTerms,
})

/** Officers sign up, then an administrator checks their service details before they can read reports. */
const agencyOfficer = (role: 'police_officer' | 'immigration_officer') =>
  z.object({
    role: z.literal(role),
    displayName: fullName,
    email,
    phoneNumber: phone,
    serviceNumber: z
      .string()
      .trim()
      .min(1, 'Please enter your service number')
      .max(30, 'Please enter a valid service number')
      .regex(/^[A-Za-z0-9][A-Za-z0-9/ -]*$/, 'Please enter a valid service number'),
    rank: z.string().trim().min(1, 'Please enter your rank').max(60),
    region: region('Please select the region you serve in'),
    password: password(8),
    acceptedTerms,
  })

/** Only these roles can sign themselves up; admin, official and ngo are assigned. */
export const registerSchema = z
  .discriminatedUnion('role', [
    citizen, mp, regionalMinister, cabinetMinister, localAssembly,
    agencyOfficer('police_officer'), agencyOfficer('immigration_officer'),
  ])
  .superRefine((value, ctx) => {
    if (value.role === 'mp' && getRegionForConstituency(value.constituency) !== value.region) {
      ctx.addIssue({ code: 'custom', path: ['constituency'], message: 'Please select a constituency' })
    }
  })
export type RegisterInput = z.input<typeof registerSchema>
export type RegisterData = z.output<typeof registerSchema>
export type SelfRegisterRole = RegisterData['role']

export const forgotPasswordSchema = z.object({ email })
export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(200),
  password: password(8),
})
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Please enter your current password').max(128),
  newPassword: password(8),
})
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1, 'Please enter your full name').max(100).optional(),
  phoneNumber: optionalPhone,
  region: optionalRegion,
  district: optionalText(100),
})
export type UpdateProfileInput = z.input<typeof updateProfileSchema>

export const preferencesSchema = z
  .object({
    notificationsEnabled: z.boolean(),
    emailNotifications: z.boolean(),
    locationSharing: z.boolean(),
    analyticsEnabled: z.boolean(),
    marketingEmails: z.boolean(),
    thirdPartySharing: z.boolean(),
    language: z.enum(LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]]),
  })
  .partial()
export type Preferences = Required<z.infer<typeof preferencesSchema>>

/** Defaults shown by the Flutter privacy dashboard. */
export const DEFAULT_PREFERENCES: Preferences = {
  notificationsEnabled: true,
  emailNotifications: false,
  locationSharing: true,
  analyticsEnabled: true,
  marketingEmails: false,
  thirdPartySharing: false,
  language: 'en',
}

export const GHANA_CARD_PATTERN = /^GHA-[A-Z0-9]{9}-[A-Z0-9]$/
export const ghanaCardSchema = z.object({
  cardNumber: z
    .string()
    .trim()
    .min(1, 'Please enter your Ghana Card number')
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(GHANA_CARD_PATTERN, 'Invalid Ghana Card format')),
  dateOfBirth: z
    .string()
    .min(1, 'Please enter your date of birth')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please enter your date of birth')
    .refine((v) => {
      const d = new Date(`${v}T00:00:00Z`)
      return !Number.isNaN(d.getTime()) && d.getUTCFullYear() >= 1900 && d <= new Date()
    }, 'Please enter a valid date of birth'),
  phoneNumber: optionalPhone,
})
export type GhanaCardInput = z.input<typeof ghanaCardSchema>

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Please enter your password').max(128),
})
