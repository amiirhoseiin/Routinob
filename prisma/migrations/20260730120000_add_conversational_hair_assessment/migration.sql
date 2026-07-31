-- CreateEnum
CREATE TYPE "HairAssessmentSource" AS ENUM ('QUESTIONNAIRE', 'CONVERSATIONAL_AI');

-- CreateEnum
CREATE TYPE "HairAssessmentSessionStatus" AS ENUM ('IN_PROGRESS', 'READY', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "HairAssessmentTurnStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "HairAssessmentSession" (
    "id" TEXT NOT NULL,
    "status" "HairAssessmentSessionStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "accessTokenHash" TEXT NOT NULL,
    "openingMessage" TEXT NOT NULL,
    "draft" JSONB NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "schemaVersion" TEXT NOT NULL,
    "model" TEXT,
    "lastInputHash" TEXT,
    "newProfileName" TEXT,
    "relationshipLabel" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,
    "careProfileId" TEXT,

    CONSTRAINT "HairAssessmentSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HairAssessmentTurn" (
    "id" TEXT NOT NULL,
    "status" "HairAssessmentTurnStatus" NOT NULL DEFAULT 'PENDING',
    "idempotencyKey" TEXT NOT NULL,
    "userMessage" TEXT NOT NULL,
    "assistantMessage" TEXT,
    "extraction" JSONB,
    "inputHash" TEXT NOT NULL,
    "model" TEXT,
    "providerResponseId" TEXT,
    "errorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sessionId" TEXT NOT NULL,

    CONSTRAINT "HairAssessmentTurn_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "HairAssessment"
ADD COLUMN "source" "HairAssessmentSource" NOT NULL DEFAULT 'QUESTIONNAIRE',
ADD COLUMN "confirmedAt" TIMESTAMP(3),
ADD COLUMN "agentSessionId" TEXT;

-- CreateIndex
CREATE INDEX "HairAssessmentSession_userId_status_updatedAt_idx" ON "HairAssessmentSession"("userId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "HairAssessmentSession_careProfileId_status_updatedAt_idx" ON "HairAssessmentSession"("careProfileId", "status", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "HairAssessmentTurn_idempotencyKey_key" ON "HairAssessmentTurn"("idempotencyKey");

-- CreateIndex
CREATE INDEX "HairAssessmentTurn_sessionId_createdAt_idx" ON "HairAssessmentTurn"("sessionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "HairAssessment_agentSessionId_key" ON "HairAssessment"("agentSessionId");

-- AddForeignKey
ALTER TABLE "HairAssessmentSession" ADD CONSTRAINT "HairAssessmentSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairAssessmentSession" ADD CONSTRAINT "HairAssessmentSession_careProfileId_fkey" FOREIGN KEY ("careProfileId") REFERENCES "CareProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairAssessmentTurn" ADD CONSTRAINT "HairAssessmentTurn_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "HairAssessmentSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairAssessment" ADD CONSTRAINT "HairAssessment_agentSessionId_fkey" FOREIGN KEY ("agentSessionId") REFERENCES "HairAssessmentSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
