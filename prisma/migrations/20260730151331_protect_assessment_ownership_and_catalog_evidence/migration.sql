-- DropForeignKey
ALTER TABLE "HairAssessment" DROP CONSTRAINT "HairAssessment_careProfileId_fkey";

-- AddForeignKey
ALTER TABLE "HairAssessment" ADD CONSTRAINT "HairAssessment_careProfileId_fkey" FOREIGN KEY ("careProfileId") REFERENCES "CareProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Values written by the former NOT NULL DEFAULT false column do not prove
-- that fragrance strength was reviewed. Reset them, then restore only the
-- products whose catalog evidence is maintained by the application seed.
UPDATE "Product"
SET "hasStrongFragrance" = NULL;

UPDATE "Product"
SET "hasStrongFragrance" = false
WHERE "slug" IN (
  'fulica-anti-dandruff-oily',
  'dermalift-vita-dry',
  'cinere-anti-frizz-conditioner',
  'lador-damage-protein-mask',
  'cinere-hair-loss-tonic',
  'dermalift-sebolift-shampoo',
  'fulica-curly-hair-mask',
  'lador-moisture-conditioner'
);

UPDATE "Product"
SET "hasStrongFragrance" = true
WHERE "slug" IN (
  'prime-kera-moist-mask',
  'prime-crystal-hair-serum'
);
