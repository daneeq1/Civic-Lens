import type { UserDto } from '@civiclens/shared'
import type { User } from '../../generated/prisma/client'
import { imageUrl } from '../../services/images'
import { readPreferences } from '../../services/notifier'
import { iso, isoOrNull } from '../../utils/dates'

export const FORMER_USER = 'Former user'

/** Lists fields one by one, so that new columns are never exposed by accident. */
export function toUserDto(u: User): UserDto {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    phoneNumber: u.phoneNumber,
    photoUrl: u.photoFile ? imageUrl(u.photoFile) : null,
    role: u.role,
    district: u.district,
    region: u.region,
    constituency: u.constituency,
    party: u.party,
    ministry: u.ministry,
    assemblyRole: u.assemblyRole,
    serviceNumber: u.serviceNumber,
    rank: u.rank,
    issueCategories: u.issueCategories,
    officialApproved: u.officialApproved,
    isVerified: u.isVerified,
    status: u.status,
    preferences: readPreferences(u.preferences),
    createdAt: iso(u.createdAt),
    lastLoginAt: isoOrNull(u.lastLoginAt),
  }
}
