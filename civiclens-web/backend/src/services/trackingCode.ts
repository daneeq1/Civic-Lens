import type { Db } from '../database/prisma'

/** ISS-2026-000001. The row lock on the counter keeps codes unique under load. */
export async function nextTrackingCode(db: Db, prefix: 'ISS' | 'REQ' | 'POL' | 'GIS', now = new Date()): Promise<string> {
  const key = `${prefix}-${now.getUTCFullYear()}`
  const [row] = await db.$queryRaw<{ value: number }[]>`
    INSERT INTO "Counter" ("key", "value") VALUES (${key}, 1)
    ON CONFLICT ("key") DO UPDATE SET "value" = "Counter"."value" + 1
    RETURNING "value"`
  return `${key}-${String(row!.value).padStart(6, '0')}`
}
