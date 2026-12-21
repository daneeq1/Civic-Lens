import { userInfo } from 'node:os'

/** Set TEST_DATABASE_URL when the local PostgreSQL needs another user or a password. */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? `postgresql://${encodeURIComponent(userInfo().username)}@localhost:5432/civiclens_test`
