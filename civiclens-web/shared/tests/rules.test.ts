import { describe, expect, it } from 'vitest'
import {
  canActAsOfficial, canManageIssue, challengeWindow, createIssueSchema, districtKey, nextStreak, normalizeRegion,
  registerSchema, serviceStepIndex, timeAgo, timeRemaining, translate,
} from '../src'

const issue = { category: 'roads', region: 'Ashanti Region', constituency: 'Bantama', district: 'Kumasi Metropolitan' }
const official = { officialApproved: true, region: null, district: null, constituency: null, issueCategories: [] }

describe('region and district names', () => {
  it('treats both region spellings as one', () => {
    expect(normalizeRegion('Greater Accra')).toBe('Greater Accra Region')
    expect(normalizeRegion(' greater accra region ')).toBe('Greater Accra Region')
    expect(normalizeRegion('Atlantis')).toBeNull()
  })
  it('ignores the assembly type', () => {
    expect(districtKey('Accra Metropolitan')).toBe('accra')
    expect(districtKey('Accra Metro Assembly')).toBe('accra')
    expect(districtKey('  ')).toBeNull()
  })
})

describe('official scope', () => {
  it('requires approval', () => {
    expect(canActAsOfficial({ ...official, role: 'mp', officialApproved: false })).toBe(false)
    expect(canActAsOfficial({ ...official, role: 'citizen' })).toBe(false)
  })
  it.each([
    [{ role: 'admin' }, true],
    [{ role: 'mp', constituency: 'Bantama' }, true],
    [{ role: 'mp', constituency: 'Yendi' }, false],
    [{ role: 'regional_minister', region: 'Ashanti' }, true],
    [{ role: 'regional_minister', region: 'Volta' }, false],
    [{ role: 'regional_minister' }, false],
    [{ role: 'cabinet_minister', issueCategories: ['Roads'] }, true],
    [{ role: 'cabinet_minister', issueCategories: ['Health'] }, false],
    [{ role: 'local_assembly', district: 'Kumasi Metro', region: 'Ashanti Region' }, true],
    [{ role: 'local_assembly', district: 'Kumasi', region: 'Volta Region' }, false],
    [{ role: 'local_assembly', district: 'Tamale' }, false],
    [{ role: 'local_assembly' }, false],
    [{ role: 'ngo' }, false],
  ])('%j -> %s', (user, allowed) => {
    expect(canManageIssue({ ...official, ...user }, issue)).toBe(allowed)
  })
})

describe('registration rules', () => {
  const base = { displayName: 'Ama Boateng', email: 'Ama@Example.com', password: 'secret', acceptedTerms: true }
  const messages = (input: unknown) => registerSchema.safeParse(input).error?.issues.map((i) => i.message) ?? []

  it('accepts a citizen and normalises the input', () => {
    const data = registerSchema.parse({ ...base, role: 'citizen', region: 'Ashanti', phoneNumber: '' })
    expect(data).toMatchObject({ email: 'ama@example.com', region: 'Ashanti Region' })
  })
  it('keeps the original messages', () => {
    expect(messages({ ...base, role: 'citizen', displayName: 'Ama' })).toContain('Please enter your full name (first and last)')
    expect(messages({ ...base, role: 'citizen', password: '12345' })).toContain('Password must be at least 6 characters')
    expect(messages({ ...base, role: 'citizen', acceptedTerms: false })).toContain('Please accept the terms and conditions')
    expect(messages({ ...base, role: 'regional_minister', region: 'Volta', phoneNumber: '0240000000' })).toContain(
      'Password must be at least 8 characters',
    )
  })
  it('rejects self-assigned privileged roles', () => {
    for (const role of ['admin', 'official', 'ngo']) expect(registerSchema.safeParse({ ...base, role }).success).toBe(false)
  })
  it('requires the constituency to belong to the region', () => {
    const mp = { ...base, role: 'mp', password: 'longenough', phoneNumber: '0240000000' }
    expect(registerSchema.safeParse({ ...mp, region: 'Northern Region', constituency: 'Yendi' }).success).toBe(true)
    expect(registerSchema.safeParse({ ...mp, region: 'Volta Region', constituency: 'Yendi' }).success).toBe(false)
  })
})

describe('issue rules', () => {
  const valid = {
    category: 'Roads', title: 'Pothole on Ring Road', description: 'A large pothole near the hospital entrance.',
    region: 'Greater Accra Region', constituency: 'Ablekuma Central', latitude: '5.6', longitude: '-0.2', isAnonymous: 'true',
  }
  it('parses multipart strings', () => {
    expect(createIssueSchema.parse(valid)).toMatchObject({ category: 'roads', latitude: 5.6, isAnonymous: true })
  })
  it('rejects short text and places outside Ghana', () => {
    expect(createIssueSchema.safeParse({ ...valid, title: 'Short' }).success).toBe(false)
    expect(createIssueSchema.safeParse({ ...valid, description: 'Too short' }).success).toBe(false)
    expect(createIssueSchema.safeParse({ ...valid, latitude: 51.5 }).success).toBe(false)
  })
})

describe('time rules', () => {
  const now = new Date('2026-03-12T10:00:00Z') // a Thursday
  it('continues, keeps or resets the streak', () => {
    expect(nextStreak(0, null, now)).toBe(1)
    expect(nextStreak(4, new Date('2026-03-11T23:59:00Z'), now)).toBe(5)
    expect(nextStreak(4, new Date('2026-03-12T00:01:00Z'), now)).toBe(4)
    expect(nextStreak(4, new Date('2026-03-10T10:00:00Z'), now)).toBe(1)
  })
  it('starts challenge weeks on Monday', () => {
    expect(challengeWindow(7, now)).toEqual({ start: new Date('2026-03-09T00:00:00Z'), end: new Date('2026-03-16T00:00:00Z') })
    expect(challengeWindow(1, now).start).toEqual(new Date('2026-03-12T00:00:00Z'))
  })
  it('formats relative times', () => {
    expect(timeAgo(new Date(now.getTime() - 59_000), now)).toBe('just now')
    expect(timeAgo(new Date(now.getTime() - 59 * 60_000), now)).toBe('59m ago')
    expect(timeAgo(new Date(now.getTime() - 23 * 3_600_000), now)).toBe('23h ago')
    expect(timeAgo(new Date(now.getTime() - 6 * 86_400_000), now)).toBe('6d ago')
    expect(timeRemaining(new Date(now.getTime() + 49 * 3_600_000), now)).toBe('2 days remaining')
  })
})

it('steps through service requests and falls back to English', () => {
  expect([serviceStepIndex('submitted'), serviceStepIndex('completed'), serviceStepIndex('?')]).toEqual([1, 4, 0])
  expect(translate('tw', 'home')).toBe('Fie')
  expect(translate('dag', 'delete_account')).toBe('Delete Account')
})
