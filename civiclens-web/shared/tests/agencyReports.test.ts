import { describe, expect, it } from 'vitest'
import {
  agencyMessageSchema, agencyOfRole, agencyPlaceSchema, agencyReportStatusSchema, canActAsOfficial, canEscalate,
  canHandleAgencyReports, categoriesFor, createAgencyReportSchema, evidenceKindOf, isOfficialRole,
  nextAgencyStatuses, registerSchema, revealIdentitySchema, ROLE_LABELS,
} from '../src'

const officer = { officialApproved: true, region: null, district: null, constituency: null, issueCategories: [] }
const NOW = new Date('2026-06-15T12:00:00Z')

describe('agency officers', () => {
  it('maps each officer role to its agency', () => {
    expect(agencyOfRole('police_officer')).toBe('police')
    expect(agencyOfRole('immigration_officer')).toBe('immigration')
    expect(agencyOfRole('admin')).toBeNull()
    expect(agencyOfRole('citizen')).toBeNull()
  })
  it('names the new roles', () => {
    expect(ROLE_LABELS.police_officer).toBe('Police Officer')
    expect(ROLE_LABELS.immigration_officer).toBe('Immigration Officer')
  })
  it('gives officers no issue, analytics or staff powers', () => {
    expect(isOfficialRole('police_officer')).toBe(false)
    expect(canActAsOfficial({ ...officer, role: 'immigration_officer' })).toBe(false)
  })
  it.each([
    ['police_officer', 'police', true, true],
    ['police_officer', 'immigration', true, false],
    ['immigration_officer', 'immigration', true, true],
    ['immigration_officer', 'immigration', false, false],
    ['admin', 'police', true, true],
    ['admin', 'immigration', false, false],
    ['official', 'police', true, false],
    ['mp', 'police', true, false],
    ['citizen', 'police', true, false],
  ] as const)('%s handling %s reports (approved %s) → %s', (role, agency, approved, expected) => {
    expect(canHandleAgencyReports({ role, officialApproved: approved }, agency)).toBe(expected)
  })
})

describe('officer registration', () => {
  const base = {
    role: 'police_officer', displayName: 'Kofi Boateng', email: 'Kofi@Example.com', phoneNumber: '+233 24 000 0000',
    password: 'longenough', serviceNumber: 'GPS/12345', rank: 'Inspector', region: 'Ashanti', acceptedTerms: true,
  }
  it('accepts a complete officer sign-up', () => {
    const r = registerSchema.safeParse(base)
    expect(r.success).toBe(true)
    if (r.success && r.data.role === 'police_officer') {
      expect(r.data.region).toBe('Ashanti Region')
      expect(r.data.email).toBe('kofi@example.com')
    }
  })
  it('requires a service number, rank and phone', () => {
    for (const field of ['serviceNumber', 'rank', 'phoneNumber']) {
      const r = registerSchema.safeParse({ ...base, [field]: '' })
      expect(r.success, field).toBe(false)
    }
  })
  it('rejects odd characters in a service number', () => {
    expect(registerSchema.safeParse({ ...base, serviceNumber: '<script>' }).success).toBe(false)
  })
  it('accepts immigration officers too', () => {
    expect(registerSchema.safeParse({ ...base, role: 'immigration_officer', serviceNumber: 'GIS-778' }).success).toBe(true)
  })
})

describe('report categories', () => {
  it('lists twelve categories for each agency', () => {
    expect(categoriesFor('police')).toHaveLength(12)
    expect(categoriesFor('immigration')).toHaveLength(12)
    expect(categoriesFor('police').map((c) => c.key)).toContain('domestic_violence')
    expect(categoriesFor('immigration').map((c) => c.key)).toContain('human_trafficking')
  })
})

describe('creating a confidential report', () => {
  const report = {
    agency: 'police', category: 'theft_robbery', description: 'My phone was snatched at the bus stop by two men on a motorbike.',
    incidentAt: '2026-06-14T18:30:00.000Z', latitude: '5.6037', longitude: '-0.1870', isAnonymous: 'true',
    confirmFacts: 'true',
  }
  const parse = (extra: Record<string, unknown> = {}) =>
    createAgencyReportSchema(NOW).safeParse({ ...report, ...extra })

  it('accepts a complete report and reads form strings', () => {
    const r = parse()
    expect(r.success).toBe(true)
    if (r.success) {
      expect(r.data.isAnonymous).toBe(true)
      expect(r.data.latitude).toBeCloseTo(5.6037)
      expect(r.data.incidentAt).toBeInstanceOf(Date)
    }
  })
  it('requires a category of the chosen agency', () => {
    expect(parse({ category: 'human_trafficking' }).success).toBe(false)
    expect(parse({ agency: 'immigration', category: 'human_trafficking' }).success).toBe(true)
  })
  it('requires a description of a specific incident', () => {
    expect(parse({ description: 'too short' }).success).toBe(false)
  })
  it('requires the reporter to confirm the facts', () => {
    expect(parse({ confirmFacts: 'false' }).success).toBe(false)
  })
  it('refuses incidents in the future', () => {
    expect(parse({ incidentAt: '2026-06-16T09:00:00.000Z' }).success).toBe(false)
  })
  it('allows no location, but not half of one, and only in Ghana', () => {
    expect(parse({ latitude: undefined, longitude: undefined }).success).toBe(true)
    expect(parse({ latitude: '' , longitude: '' }).success).toBe(true)
    expect(parse({ longitude: undefined }).success).toBe(false)
    expect(parse({ latitude: '51.5', longitude: '-0.12' }).success).toBe(false)
  })
})

describe('report statuses', () => {
  it('moves forward and can reopen', () => {
    expect(nextAgencyStatuses('submitted')).toEqual(['under_review', 'closed'])
    expect(nextAgencyStatuses('investigating')).toEqual(['resolved', 'closed'])
    expect(nextAgencyStatuses('closed')).toEqual(['under_review'])
  })
  it('needs a note to close', () => {
    expect(agencyReportStatusSchema.safeParse({ status: 'closed' }).success).toBe(false)
    expect(agencyReportStatusSchema.safeParse({ status: 'closed', note: 'No further action is possible.' }).success).toBe(true)
    expect(agencyReportStatusSchema.safeParse({ status: 'under_review' }).success).toBe(true)
  })
})

describe('escalation', () => {
  const days = (n: number) => new Date(NOW.getTime() - n * 86_400_000)
  it('is open after seven days while the report is unresolved', () => {
    expect(canEscalate({ status: 'under_review', createdAt: days(8), escalatedAt: null }, NOW)).toBe(true)
    expect(canEscalate({ status: 'under_review', createdAt: days(3), escalatedAt: null }, NOW)).toBe(false)
    expect(canEscalate({ status: 'resolved', createdAt: days(30), escalatedAt: null }, NOW)).toBe(false)
    expect(canEscalate({ status: 'submitted', createdAt: days(30), escalatedAt: days(1) }, NOW)).toBe(false)
  })
})

describe('evidence files', () => {
  it('sorts accepted types and refuses others', () => {
    expect(evidenceKindOf('image/jpeg')).toBe('photo')
    expect(evidenceKindOf('application/pdf')).toBe('document')
    expect(evidenceKindOf('video/mp4')).toBe('video')
    expect(evidenceKindOf('application/x-msdownload')).toBeNull()
  })
})

describe('other report forms', () => {
  it('keeps messages short and non-empty', () => {
    expect(agencyMessageSchema.safeParse({ body: '   ' }).success).toBe(false)
    expect(agencyMessageSchema.safeParse({ body: 'Thank you.' }).success).toBe(true)
  })
  it('matches a place to its agency', () => {
    const place = { agency: 'police', kind: 'police_station', name: 'Kaneshie District Police', region: 'Greater Accra' }
    expect(agencyPlaceSchema.safeParse(place).success).toBe(true)
    expect(agencyPlaceSchema.safeParse({ ...place, kind: 'border_checkpoint' }).success).toBe(false)
  })
  it('asks for a real reason before revealing a reporter', () => {
    expect(revealIdentitySchema.safeParse({ reason: 'court' }).success).toBe(false)
    expect(revealIdentitySchema.safeParse({ reason: 'Court order 2026/115 from the Accra High Court.' }).success).toBe(true)
  })
})
