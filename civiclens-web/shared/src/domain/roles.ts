/** Ported from lib/models/user_model.dart. */
import { districtKey, normalizeRegion } from './geo'

export const USER_ROLES = [
  'citizen',
  'official',
  'admin',
  'ngo',
  'mp',
  'regional_minister',
  'cabinet_minister',
  'local_assembly',
  'police_officer',
  'immigration_officer',
] as const
export type UserRole = (typeof USER_ROLES)[number]

export const ROLE_LABELS: Record<UserRole, string> = {
  citizen: 'Citizen',
  official: 'Government Official',
  admin: 'Administrator',
  ngo: 'NGO/Donor',
  mp: 'Member of Parliament',
  regional_minister: 'Regional Minister',
  cabinet_minister: 'Cabinet Minister',
  local_assembly: 'Local Assembly Official',
  police_officer: 'Police Officer',
  immigration_officer: 'Immigration Officer',
}

const OFFICIAL_ROLES: readonly UserRole[] = [
  'official',
  'admin',
  'mp',
  'regional_minister',
  'cabinet_minister',
  'local_assembly',
]

export function isOfficialRole(role: string): boolean {
  return OFFICIAL_ROLES.includes(role as UserRole)
}

export interface OfficialScope {
  role: string
  officialApproved: boolean
  region?: string | null
  district?: string | null
  constituency?: string | null
  issueCategories?: string[] | null
}

/** Officials act only after their identity was approved, as every sign-up screen promises. */
export function canActAsOfficial(user: OfficialScope): boolean {
  return isOfficialRole(user.role) && user.officialApproved
}

export function canViewAnalytics(user: OfficialScope): boolean {
  return canActAsOfficial(user) || (user.role === 'ngo' && user.officialApproved)
}

/** Which issues an approved official may change: the scope each role registered for. */
export function canManageIssue(
  user: OfficialScope,
  issue: {
    category: string
    region?: string | null
    constituency?: string | null
    district?: string | null
  },
): boolean {
  if (!canActAsOfficial(user)) return false
  switch (user.role) {
    case 'admin':
    case 'official':
      return true
    case 'mp':
      return !!user.constituency && user.constituency === issue.constituency
    case 'regional_minister': {
      const region = normalizeRegion(user.region)
      return region !== null && region === normalizeRegion(issue.region)
    }
    case 'cabinet_minister':
      return (user.issueCategories ?? []).some((c) => c.toLowerCase() === issue.category.toLowerCase())
    case 'local_assembly': {
      const key = districtKey(user.district)
      if (key === null) return false
      const region = normalizeRegion(user.region)
      if (region !== null && region !== normalizeRegion(issue.region)) return false
      return key === districtKey(issue.district) || key === districtKey(issue.constituency)
    }
    default:
      return false
  }
}
