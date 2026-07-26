-- CreateEnum
CREATE TYPE "CareProfileType" AS ENUM ('SELF', 'OTHER');

-- AlterTable
ALTER TABLE "HairAssessment" ADD COLUMN     "careProfileId" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passwordHash" TEXT;

-- CreateTable
CREATE TABLE "UserSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "UserSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareProfile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "CareProfileType" NOT NULL,
    "relationshipLabel" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "CareProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HairProfile" (
    "id" TEXT NOT NULL,
    "hairType" "HairType",
    "scalpType" "ScalpType",
    "primaryConcern" "PrimaryConcern",
    "isColorTreated" BOOLEAN,
    "fragrancePreference" "FragrancePreference",
    "budgetMaximum" DECIMAL(12,0),
    "derivedNeeds" "HairCareNeed"[],
    "derivedRequirements" "ProductRequirement"[],
    "derivedRestrictions" "ProductRestriction"[],
    "experienceNotes" TEXT,
    "lastAssessedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "careProfileId" TEXT NOT NULL,

    CONSTRAINT "HairProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserSession_tokenHash_key" ON "UserSession"("tokenHash");

-- CreateIndex
CREATE INDEX "UserSession_userId_idx" ON "UserSession"("userId");

-- CreateIndex
CREATE INDEX "UserSession_expiresAt_idx" ON "UserSession"("expiresAt");

-- CreateIndex
CREATE INDEX "CareProfile_userId_createdAt_idx" ON "CareProfile"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CareProfile_userId_isDefault_idx" ON "CareProfile"("userId", "isDefault");

-- CreateIndex
CREATE UNIQUE INDEX "CareProfile_userId_type_name_key" ON "CareProfile"("userId", "type", "name");

-- CreateIndex
CREATE UNIQUE INDEX "HairProfile_careProfileId_key" ON "HairProfile"("careProfileId");

-- CreateIndex
CREATE INDEX "HairAssessment_careProfileId_createdAt_idx" ON "HairAssessment"("careProfileId", "createdAt");

-- AddForeignKey
ALTER TABLE "UserSession" ADD CONSTRAINT "UserSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareProfile" ADD CONSTRAINT "CareProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairProfile" ADD CONSTRAINT "HairProfile_careProfileId_fkey" FOREIGN KEY ("careProfileId") REFERENCES "CareProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairAssessment" ADD CONSTRAINT "HairAssessment_careProfileId_fkey" FOREIGN KEY ("careProfileId") REFERENCES "CareProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
