-- CreateEnum
CREATE TYPE "CatalogDataConfidence" AS ENUM ('VERIFIED', 'ESTIMATED');

-- CreateEnum
CREATE TYPE "ProductCurrency" AS ENUM ('TOMAN');

-- CreateEnum
CREATE TYPE "ProductAvailability" AS ENUM ('IN_STOCK', 'LIMITED', 'OUT_OF_STOCK', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ProductSizeUnit" AS ENUM ('ML', 'GRAM', 'COUNT');

-- CreateEnum
CREATE TYPE "ProductForm" AS ENUM ('LIQUID', 'CREAM', 'GEL', 'OIL', 'SERUM', 'SPRAY', 'LOTION', 'FOAM');

-- CreateEnum
CREATE TYPE "ProductClaim" AS ENUM ('SULFATE_FREE', 'PARABEN_FREE', 'SILICONE_FREE', 'SALT_FREE', 'FRAGRANCE_FREE', 'LEAVE_IN', 'HEAT_PROTECTION', 'KERATIN_SAFE');

-- AlterTable
ALTER TABLE "Product"
ADD COLUMN "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "availability" "ProductAvailability" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN "benefits" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "claims" "ProductClaim"[] DEFAULT ARRAY[]::"ProductClaim"[],
ADD COLUMN "currency" "ProductCurrency" NOT NULL DEFAULT 'TOMAN',
ADD COLUMN "dataVerifiedAt" TIMESTAMP(3),
ADD COLUMN "englishName" TEXT,
ADD COLUMN "form" "ProductForm",
ADD COLUMN "fullIngredients" TEXT,
ADD COLUMN "keyIngredients" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "marketPriceMax" DECIMAL(12,0),
ADD COLUMN "marketPriceMin" DECIMAL(12,0),
ADD COLUMN "minimumAge" INTEGER,
ADD COLUMN "priceCheckedAt" TIMESTAMP(3),
ADD COLUMN "priceConfidence" "CatalogDataConfidence" NOT NULL DEFAULT 'ESTIMATED',
ADD COLUMN "priceSourceUrl" TEXT,
ADD COLUMN "professionalReviewNote" TEXT,
ADD COLUMN "purchaseUrl" TEXT,
ADD COLUMN "requiresProfessionalReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "sizeUnit" "ProductSizeUnit",
ADD COLUMN "sizeValue" DECIMAL(8,2),
ADD COLUMN "sourceUrl" TEXT;

-- AlterTable
ALTER TABLE "ProductImage"
ADD COLUMN "sourceName" TEXT,
ADD COLUMN "sourcePageUrl" TEXT,
ADD COLUMN "usageRightsNote" TEXT;

-- CreateTable
CREATE TABLE "ProductPriceSnapshot" (
    "id" TEXT NOT NULL,
    "price" DECIMAL(12,0) NOT NULL,
    "marketPriceMin" DECIMAL(12,0),
    "marketPriceMax" DECIMAL(12,0),
    "currency" "ProductCurrency" NOT NULL DEFAULT 'TOMAN',
    "availability" "ProductAvailability" NOT NULL DEFAULT 'UNKNOWN',
    "sourceName" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "productId" TEXT NOT NULL,

    CONSTRAINT "ProductPriceSnapshot_pkey" PRIMARY KEY ("id")
);

-- Data integrity checks
ALTER TABLE "Product"
ADD CONSTRAINT "Product_price_positive" CHECK ("price" > 0),
ADD CONSTRAINT "Product_market_price_min_positive" CHECK ("marketPriceMin" IS NULL OR "marketPriceMin" > 0),
ADD CONSTRAINT "Product_market_price_max_positive" CHECK ("marketPriceMax" IS NULL OR "marketPriceMax" > 0),
ADD CONSTRAINT "Product_market_price_range_valid" CHECK ("marketPriceMin" IS NULL OR "marketPriceMax" IS NULL OR "marketPriceMin" <= "marketPriceMax"),
ADD CONSTRAINT "Product_price_within_market_range" CHECK (
  "marketPriceMin" IS NULL OR
  "marketPriceMax" IS NULL OR
  ("price" >= "marketPriceMin" AND "price" <= "marketPriceMax")
),
ADD CONSTRAINT "Product_size_positive" CHECK ("sizeValue" IS NULL OR "sizeValue" > 0),
ADD CONSTRAINT "Product_minimum_age_valid" CHECK ("minimumAge" IS NULL OR "minimumAge" >= 0);

ALTER TABLE "ProductPriceSnapshot"
ADD CONSTRAINT "ProductPriceSnapshot_price_positive" CHECK ("price" > 0),
ADD CONSTRAINT "ProductPriceSnapshot_market_price_min_positive" CHECK ("marketPriceMin" IS NULL OR "marketPriceMin" > 0),
ADD CONSTRAINT "ProductPriceSnapshot_market_price_max_positive" CHECK ("marketPriceMax" IS NULL OR "marketPriceMax" > 0),
ADD CONSTRAINT "ProductPriceSnapshot_market_price_range_valid" CHECK (
  "marketPriceMin" IS NULL OR
  "marketPriceMax" IS NULL OR
  "marketPriceMin" <= "marketPriceMax"
);

-- CreateIndex
CREATE INDEX "ProductPriceSnapshot_productId_observedAt_idx" ON "ProductPriceSnapshot"("productId", "observedAt");

-- CreateIndex
CREATE INDEX "ProductPriceSnapshot_availability_observedAt_idx" ON "ProductPriceSnapshot"("availability", "observedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductPriceSnapshot_productId_sourceName_observedAt_key" ON "ProductPriceSnapshot"("productId", "sourceName", "observedAt");

-- CreateIndex
CREATE INDEX "Product_availability_isActive_idx" ON "Product"("availability", "isActive");

-- CreateIndex
CREATE INDEX "Product_price_idx" ON "Product"("price");

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_productId_url_key" ON "ProductImage"("productId", "url");

-- Enforce one primary image for each product while still allowing galleries.
CREATE UNIQUE INDEX "ProductImage_one_primary_per_product_key"
ON "ProductImage"("productId")
WHERE "isPrimary" = true;

-- AddForeignKey
ALTER TABLE "ProductPriceSnapshot"
ADD CONSTRAINT "ProductPriceSnapshot_productId_fkey"
FOREIGN KEY ("productId") REFERENCES "Product"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
