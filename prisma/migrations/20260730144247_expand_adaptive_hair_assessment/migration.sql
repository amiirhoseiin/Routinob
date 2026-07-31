-- CreateEnum
CREATE TYPE "HeatStylingFrequency" AS ENUM ('RARELY_OR_NEVER', 'ONE_TO_TWO_WEEKLY', 'THREE_PLUS_WEEKLY');

-- CreateEnum
CREATE TYPE "ScalpSymptom" AS ENUM ('ITCHING', 'FLAKING', 'REDNESS_OR_BURNING', 'TENDERNESS_OR_PAIN', 'OPEN_SORE_OR_BLEEDING', 'PUS_OR_INFECTION');

-- CreateEnum
CREATE TYPE "HairLossPattern" AS ENUM ('GRADUAL_DIFFUSE', 'SUDDEN_DIFFUSE', 'PATCHY', 'BREAKAGE', 'POSTPARTUM', 'UNSURE');

-- CreateEnum
CREATE TYPE "SpecialConsideration" AS ENUM ('KNOWN_INGREDIENT_REACTION', 'DIAGNOSED_SCALP_CONDITION', 'PREGNANT_OR_BREASTFEEDING', 'UNDER_12', 'RECENT_SCALP_PROCEDURE', 'CHEMICAL_STRAIGHTENING_OR_PERM', 'EXTENSIONS_OR_PROTECTIVE_STYLE', 'FREQUENT_SWIMMING');

-- CreateEnum
CREATE TYPE "HairSafetySignal" AS ENUM ('SUDDEN_OR_SEVERE_HAIR_LOSS', 'PATCHY_HAIR_LOSS', 'OPEN_SORE_OR_BLEEDING', 'PUS_OR_INFECTION', 'INTENSE_PAIN_OR_BURNING', 'RAPIDLY_WORSENING', 'SERIOUS_PRODUCT_REACTION', 'DIAGNOSED_SCALP_CONDITION', 'RECENT_SCALP_PROCEDURE', 'OTHER_WARNING_SIGN');

-- CreateEnum
CREATE TYPE "ProductApplicationArea" AS ENUM ('UNKNOWN', 'SCALP', 'LENGTHS', 'BOTH');

-- AlterTable
ALTER TABLE "HairAssessment" ADD COLUMN     "assessmentVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "hairLossPattern" "HairLossPattern",
ADD COLUMN     "heatStylingFrequency" "HeatStylingFrequency",
ADD COLUMN     "isBleached" BOOLEAN,
ADD COLUMN     "professionalReviewReason" TEXT,
ADD COLUMN     "requiresIngredientReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "requiresProfessionalReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "safetySignals" "HairSafetySignal"[] DEFAULT ARRAY[]::"HairSafetySignal"[],
ADD COLUMN     "scalpSymptoms" "ScalpSymptom"[] DEFAULT ARRAY[]::"ScalpSymptom"[],
ADD COLUMN     "secondaryConcerns" "PrimaryConcern"[] DEFAULT ARRAY[]::"PrimaryConcern"[],
ADD COLUMN     "specialConsiderations" "SpecialConsideration"[] DEFAULT ARRAY[]::"SpecialConsideration"[];

-- AlterTable
ALTER TABLE "HairProfile" ADD COLUMN     "assessmentVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "hairLossPattern" "HairLossPattern",
ADD COLUMN     "heatStylingFrequency" "HeatStylingFrequency",
ADD COLUMN     "isBleached" BOOLEAN,
ADD COLUMN     "professionalReviewReason" TEXT,
ADD COLUMN     "requiresIngredientReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "requiresProfessionalReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "safetySignals" "HairSafetySignal"[] DEFAULT ARRAY[]::"HairSafetySignal"[],
ADD COLUMN     "scalpSymptoms" "ScalpSymptom"[] DEFAULT ARRAY[]::"ScalpSymptom"[],
ADD COLUMN     "secondaryConcerns" "PrimaryConcern"[] DEFAULT ARRAY[]::"PrimaryConcern"[],
ADD COLUMN     "specialConsiderations" "SpecialConsideration"[] DEFAULT ARRAY[]::"SpecialConsideration"[];

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "applicationArea" "ProductApplicationArea" NOT NULL DEFAULT 'UNKNOWN',
ALTER COLUMN "hasStrongFragrance" DROP NOT NULL,
ALTER COLUMN "hasStrongFragrance" DROP DEFAULT;

-- Backfill the catalog by where a product is applied. This prevents a
-- length-only conditioner or mask from being rejected for a scalp mismatch.
UPDATE "Product" AS product
SET "applicationArea" = CASE
  WHEN category."slug" IN ('shampoo', 'scalp-tonic')
    THEN 'SCALP'::"ProductApplicationArea"
  WHEN category."slug" IN ('conditioner', 'hair-mask', 'hair-serum')
    THEN 'LENGTHS'::"ProductApplicationArea"
  ELSE 'UNKNOWN'::"ProductApplicationArea"
END
FROM "ProductCategory" AS category
WHERE product."categoryId" = category."id";
