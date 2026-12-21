-- CreateEnum
CREATE TYPE "Agency" AS ENUM ('police', 'immigration');

-- CreateEnum
CREATE TYPE "AgencyPlaceKind" AS ENUM ('police_station', 'immigration_office', 'border_checkpoint');

-- CreateEnum
CREATE TYPE "AgencyReportStatus" AS ENUM ('submitted', 'under_review', 'investigating', 'resolved', 'closed');

-- CreateEnum
CREATE TYPE "EvidenceKind" AS ENUM ('photo', 'video', 'document');

-- CreateEnum
CREATE TYPE "AgencyEventKind" AS ENUM ('submitted', 'status_changed', 'escalated', 'place_assigned');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'police_officer';
ALTER TYPE "UserRole" ADD VALUE 'immigration_officer';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "rank" TEXT,
ADD COLUMN     "serviceNumber" TEXT;

-- CreateTable
CREATE TABLE "AgencyPlace" (
    "id" UUID NOT NULL,
    "agency" "Agency" NOT NULL,
    "kind" "AgencyPlaceKind" NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "address" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "AgencyPlace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyReport" (
    "id" UUID NOT NULL,
    "trackingCode" TEXT NOT NULL,
    "agency" "Agency" NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "incidentAt" TIMESTAMPTZ(3) NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "address" TEXT,
    "region" TEXT,
    "placeId" UUID,
    "reporterId" UUID,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT true,
    "status" "AgencyReportStatus" NOT NULL DEFAULT 'submitted',
    "escalatedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "AgencyReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyEvidence" (
    "id" UUID NOT NULL,
    "reportId" UUID NOT NULL,
    "kind" "EvidenceKind" NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "file" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyReportMessage" (
    "id" UUID NOT NULL,
    "reportId" UUID NOT NULL,
    "authorId" UUID,
    "fromReporter" BOOLEAN NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyReportMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgencyReportEvent" (
    "id" UUID NOT NULL,
    "reportId" UUID NOT NULL,
    "kind" "AgencyEventKind" NOT NULL,
    "status" "AgencyReportStatus",
    "note" TEXT,
    "actorId" UUID,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgencyReportEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AgencyPlace_agency_active_region_idx" ON "AgencyPlace"("agency", "active", "region");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyPlace_agency_kind_name_region_key" ON "AgencyPlace"("agency", "kind", "name", "region");

-- CreateIndex
CREATE UNIQUE INDEX "AgencyReport_trackingCode_key" ON "AgencyReport"("trackingCode");

-- CreateIndex
CREATE INDEX "AgencyReport_agency_status_createdAt_idx" ON "AgencyReport"("agency", "status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AgencyReport_agency_escalatedAt_idx" ON "AgencyReport"("agency", "escalatedAt");

-- CreateIndex
CREATE INDEX "AgencyReport_reporterId_createdAt_idx" ON "AgencyReport"("reporterId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "AgencyEvidence_file_key" ON "AgencyEvidence"("file");

-- CreateIndex
CREATE INDEX "AgencyEvidence_reportId_idx" ON "AgencyEvidence"("reportId");

-- CreateIndex
CREATE INDEX "AgencyReportMessage_reportId_createdAt_idx" ON "AgencyReportMessage"("reportId", "createdAt");

-- CreateIndex
CREATE INDEX "AgencyReportEvent_reportId_createdAt_idx" ON "AgencyReportEvent"("reportId", "createdAt");

-- AddForeignKey
ALTER TABLE "AgencyReport" ADD CONSTRAINT "AgencyReport_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "AgencyPlace"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyReport" ADD CONSTRAINT "AgencyReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyEvidence" ADD CONSTRAINT "AgencyEvidence_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "AgencyReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyReportMessage" ADD CONSTRAINT "AgencyReportMessage_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "AgencyReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyReportMessage" ADD CONSTRAINT "AgencyReportMessage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyReportEvent" ADD CONSTRAINT "AgencyReportEvent_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "AgencyReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgencyReportEvent" ADD CONSTRAINT "AgencyReportEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
