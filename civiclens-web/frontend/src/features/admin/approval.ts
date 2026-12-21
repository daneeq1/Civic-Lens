import { isOfficialRole, type UserDto } from '@civiclens/shared'

export const needsApproval = (user: UserDto) => (isOfficialRole(user.role) || user.role === 'ngo') && !user.officialApproved
