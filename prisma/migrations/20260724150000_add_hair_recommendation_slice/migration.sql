-- CreateEnum
CREATE TYPE "HairType" AS ENUM ('STRAIGHT', 'WAVY', 'CURLY');

-- CreateEnum
CREATE TYPE "ScalpType" AS ENUM ('DRY', 'NORMAL', 'OILY');

-- CreateEnum
CREATE TYPE "PrimaryConcern" AS ENUM ('FRIZZ', 'DRYNESS', 'DANDRUFF', 'HAIR_LOSS', 'DAMAGE');

-- CreateEnum
CREATE TYPE "FragrancePreference" AS ENUM ('NO_PREFERENCE', 'AVOID_STRONG_FRAGRANCE');

-- CreateEnum
CREATE TYPE "HairCareNeed" AS ENUM ('ANTI_FRIZZ', 'MOISTURIZING', 'ANTI_DANDRUFF', 'HAIR_LOSS_SUPPORT', 'REPAIR', 'OIL_CONTROL', 'SCALP_HYDRATION');

-- CreateEnum
CREATE TYPE "ProductRequirement" AS ENUM ('COLOR_SAFE');

-- CreateEnum
CREATE TYPE "ProductRestriction" AS ENUM ('STRONG_FRAGRANCE');

-- AlterTable
ALTER TABLE "Product"
ADD COLUMN "price" DECIMAL(12,0) NOT NULL DEFAULT 0,
ADD COLUMN "suitableHairTypes" "HairType"[] NOT NULL DEFAULT ARRAY[]::"HairType"[],
ADD COLUMN "suitableScalpTypes" "ScalpType"[] NOT NULL DEFAULT ARRAY[]::"ScalpType"[],
ADD COLUMN "supportedConcerns" "PrimaryConcern"[] NOT NULL DEFAULT ARRAY[]::"PrimaryConcern"[],
ADD COLUMN "isColorSafe" BOOLEAN,
ADD COLUMN "hasStrongFragrance" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Product"
ALTER COLUMN "price" DROP DEFAULT,
ALTER COLUMN "suitableHairTypes" DROP DEFAULT,
ALTER COLUMN "suitableScalpTypes" DROP DEFAULT,
ALTER COLUMN "supportedConcerns" DROP DEFAULT;

-- CreateTable
CREATE TABLE "HairAssessment" (
    "id" TEXT NOT NULL,
    "hairType" "HairType" NOT NULL,
    "scalpType" "ScalpType" NOT NULL,
    "primaryConcern" "PrimaryConcern" NOT NULL,
    "isColorTreated" BOOLEAN NOT NULL,
    "fragrancePreference" "FragrancePreference" NOT NULL,
    "budgetMaximum" DECIMAL(12,0) NOT NULL,
    "derivedNeeds" "HairCareNeed"[],
    "derivedRequirements" "ProductRequirement"[],
    "derivedRestrictions" "ProductRestriction"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HairAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HairAssessment_createdAt_idx" ON "HairAssessment"("createdAt");
