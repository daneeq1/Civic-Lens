-- Rollback of migration 20261221090323_agency_reports (police and immigration reports).
-- DESTRUCTIVE: removes every confidential report, its evidence records, messages and history,
-- every station/office/checkpoint, and the service number and rank of every user.
-- Read docs/AGENCY_REPORTS.md ("Rolling back") first: back up the database and EVIDENCE_DIR,
-- and stop the service. Run with: psql --single-transaction -v ON_ERROR_STOP=1 -f <this file>

-- 1. Refuse to run while accounts still hold an officer role. Somebody has to decide what
--    happens to them (change the role or delete the account) before the role can go.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "User" WHERE "role"::text IN ('police_officer', 'immigration_officer')) THEN
    RAISE EXCEPTION 'Officer accounts still exist; change their role or delete them first';
  END IF;
END $$;

-- 2. Tables, children first.
DROP TABLE "AgencyReportEvent";
DROP TABLE "AgencyReportMessage";
DROP TABLE "AgencyEvidence";
DROP TABLE "AgencyReport";
DROP TABLE "AgencyPlace";

-- 3. Types only these tables used.
DROP TYPE "AgencyEventKind";
DROP TYPE "EvidenceKind";
DROP TYPE "AgencyReportStatus";
DROP TYPE "AgencyPlaceKind";
DROP TYPE "Agency";

-- 4. Officer details on users.
ALTER TABLE "User" DROP COLUMN "rank", DROP COLUMN "serviceNumber";

-- 5. PostgreSQL cannot remove a value from an enum, so the role type is made again without them.
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
CREATE TYPE "UserRole" AS ENUM ('citizen', 'official', 'admin', 'ngo', 'mp', 'regional_minister', 'cabinet_minister', 'local_assembly');
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole" USING ("role"::text::"UserRole");
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'citizen';
DROP TYPE "UserRole_old";

-- 6. Tell Prisma the migration is no longer applied, so that a later deploy can apply it again.
DELETE FROM "_prisma_migrations" WHERE "migration_name" = '20261221090323_agency_reports';
