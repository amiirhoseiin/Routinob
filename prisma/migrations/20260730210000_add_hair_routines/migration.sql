-- CreateEnum
CREATE TYPE "HairRoutineStatus" AS ENUM ('RECOMMENDED', 'PARTIALLY_PURCHASED', 'FULLY_PURCHASED', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "HairRoutineStep" AS ENUM ('CLEANSE', 'CONDITION', 'TREATMENT', 'LEAVE_IN', 'SCALP_CARE');

-- CreateTable
CREATE TABLE "HairRoutine" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "HairRoutineStatus" NOT NULL DEFAULT 'RECOMMENDED',
    "builderVersion" INTEGER NOT NULL,
    "totalPriceSnapshot" DECIMAL(12,0) NOT NULL,
    "selectedTotalPriceSnapshot" DECIMAL(12,0) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "careProfileId" TEXT,

    CONSTRAINT "HairRoutine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HairRoutineItem" (
    "id" TEXT NOT NULL,
    "step" "HairRoutineStep" NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "isRequired" BOOLEAN NOT NULL,
    "isSelected" BOOLEAN NOT NULL DEFAULT true,
    "isPurchased" BOOLEAN NOT NULL DEFAULT false,
    "priceSnapshot" DECIMAL(12,0) NOT NULL,
    "explanation" TEXT NOT NULL,
    "recommendationWarnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "usageInstructions" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "routineId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,

    CONSTRAINT "HairRoutineItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HairRoutine_assessmentId_key" ON "HairRoutine"("assessmentId");

-- CreateIndex
CREATE INDEX "HairRoutine_careProfileId_status_createdAt_idx" ON "HairRoutine"("careProfileId", "status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "HairRoutineItem_routineId_step_key" ON "HairRoutineItem"("routineId", "step");

-- CreateIndex
CREATE INDEX "HairRoutineItem_routineId_position_idx" ON "HairRoutineItem"("routineId", "position");

-- CreateIndex
CREATE INDEX "HairRoutineItem_productId_idx" ON "HairRoutineItem"("productId");

-- CreateIndex
CREATE INDEX "HairRoutineItem_routineId_isSelected_idx" ON "HairRoutineItem"("routineId", "isSelected");

-- AddForeignKey
ALTER TABLE "HairRoutine" ADD CONSTRAINT "HairRoutine_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "HairAssessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairRoutine" ADD CONSTRAINT "HairRoutine_careProfileId_fkey" FOREIGN KEY ("careProfileId") REFERENCES "CareProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairRoutineItem" ADD CONSTRAINT "HairRoutineItem_routineId_fkey" FOREIGN KEY ("routineId") REFERENCES "HairRoutine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HairRoutineItem" ADD CONSTRAINT "HairRoutineItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
