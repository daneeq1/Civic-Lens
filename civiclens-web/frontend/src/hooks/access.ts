import { canActAsOfficial, type UserDto } from '@civiclens/shared'

/** The people who process service requests. The server checks this again. */
export const isStaff = (user: UserDto) => (user.role === 'admin' || user.role === 'official') && canActAsOfficial(user)
