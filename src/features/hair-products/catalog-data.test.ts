import assert from "node:assert/strict";
import test from "node:test";
import {
  catalogBrands,
  catalogCategories,
  catalogProducts,
} from "../../../prisma/catalog-data.ts";
import {
  getProductRecommendationWarnings,
  isProductEligible,
} from "../hair-assessment/product-filter";
import type {
  AssessmentAnswers,
  HairType,
  PrimaryConcern,
  ScalpType,
} from "../hair-assessment/types";

const hairTypes: HairType[] = ["STRAIGHT", "WAVY", "CURLY"];
const scalpTypes: ScalpType[] = ["DRY", "NORMAL", "OILY"];
const concerns: PrimaryConcern[] = [
  "FRIZZ",
  "DRYNESS",
  "DANDRUFF",
  "HAIR_LOSS",
  "DAMAGE",
];

test("catalog is broad, relationally valid, and uniquely addressable", () => {
  assert.ok(catalogProducts.length >= 40);
  assert.ok(catalogBrands.length >= 12);
  assert.equal(catalogCategories.length, 7);
  assert.equal(new Set(catalogProducts.map((product) => product.slug)).size, catalogProducts.length);
  assert.equal(
    new Set(catalogProducts.map((product) => product.image.url)).size,
    catalogProducts.length,
  );

  const brandSlugs = new Set<string>(
    catalogBrands.map((brand) => brand.slug),
  );
  const categorySlugs = new Set<string>(
    catalogCategories.map((category) => category.slug),
  );

  for (const product of catalogProducts) {
    assert.ok(brandSlugs.has(product.brandSlug), product.slug);
    assert.ok(categorySlugs.has(product.categorySlug), product.slug);
  }
});

test("every product has complete price, source, suitability, and image evidence", () => {
  for (const product of catalogProducts) {
    assert.ok(product.price > 0, `${product.slug}: positive price`);
    assert.ok(
      product.marketPriceMin <= product.price &&
        product.price <= product.marketPriceMax,
      `${product.slug}: price within observed range`,
    );
    assert.equal(product.priceConfidence, "VERIFIED", product.slug);
    assert.ok(!Number.isNaN(Date.parse(product.priceCheckedAt)), product.slug);
    assert.ok(!Number.isNaN(Date.parse(product.dataVerifiedAt)), product.slug);
    assert.match(product.priceSourceUrl, /^https:\/\//, product.slug);
    assert.match(product.sourceUrl, /^https:\/\//, product.slug);
    assert.ok(product.sizeValue > 0, product.slug);
    assert.ok(product.suitableHairTypes.length > 0, product.slug);
    assert.ok(product.suitableScalpTypes.length > 0, product.slug);
    assert.ok(product.supportedConcerns.length > 0, product.slug);
    assert.ok(product.benefits.length > 0, product.slug);
    assert.notEqual(product.applicationArea, "UNKNOWN", product.slug);
    assert.match(product.image.url, /^https:\/\//, product.slug);
    assert.ok(product.image.altText.includes(product.name), product.slug);
    assert.match(product.image.sourcePageUrl, /^https:\/\//, product.slug);

    if (product.claims.includes("FRAGRANCE_FREE")) {
      assert.equal(product.hasStrongFragrance, false, product.slug);
    }
    if (product.requiresProfessionalReview) {
      assert.ok(product.professionalReviewNote, product.slug);
    }
  }
});

test("all core hair, scalp, and concern combinations have an eligible option at 350k", () => {
  const products = catalogProducts
    .filter(
      (product) =>
        product.availability === "IN_STOCK" &&
        !product.requiresProfessionalReview,
    )
    .map((product) => ({
      id: product.slug,
      name: product.name,
      price: product.price,
      suitableHairTypes: product.suitableHairTypes,
      suitableScalpTypes: product.suitableScalpTypes,
      supportedConcerns: product.supportedConcerns,
      isColorSafe: product.isColorSafe,
      hasStrongFragrance: product.hasStrongFragrance,
      applicationArea: product.applicationArea,
    }));
  const missing: string[] = [];

  for (const hairType of hairTypes) {
    for (const scalpType of scalpTypes) {
      for (const primaryConcern of concerns) {
        const assessment: AssessmentAnswers = {
          hairType,
          scalpType,
          primaryConcern,
          isColorTreated: false,
          fragrancePreference: "NO_PREFERENCE",
          budgetMaximum: 350_000,
        };
        if (
          !products.some((product) =>
            isProductEligible(product, assessment),
          )
        ) {
          missing.push(`${hairType}/${scalpType}/${primaryConcern}`);
        }
      }
    }
  }

  assert.deepEqual(missing, []);
});

test("every core combination has at least two eligible choices at 700k", () => {
  const products = catalogProducts
    .filter(
      (product) =>
        product.availability === "IN_STOCK" &&
        !product.requiresProfessionalReview,
    )
    .map((product) => ({
      id: product.slug,
      name: product.name,
      price: product.price,
      suitableHairTypes: product.suitableHairTypes,
      suitableScalpTypes: product.suitableScalpTypes,
      supportedConcerns: product.supportedConcerns,
      isColorSafe: product.isColorSafe,
      hasStrongFragrance: product.hasStrongFragrance,
      applicationArea: product.applicationArea,
    }));
  const insufficient: string[] = [];

  for (const hairType of hairTypes) {
    for (const scalpType of scalpTypes) {
      for (const primaryConcern of concerns) {
        const assessment: AssessmentAnswers = {
          hairType,
          scalpType,
          primaryConcern,
          isColorTreated: false,
          fragrancePreference: "NO_PREFERENCE",
          budgetMaximum: 700_000,
        };
        const count = products.filter((product) =>
          isProductEligible(product, assessment),
        ).length;
        if (count < 2) {
          insufficient.push(
            `${hairType}/${scalpType}/${primaryConcern}:${count}`,
          );
        }
      }
    }
  }

  assert.deepEqual(insufficient, []);
});

test("every uncolored core combination has a fragrance-verified option at 350k", () => {
  const products = catalogProducts
    .filter(
      (product) =>
        product.availability === "IN_STOCK" &&
        !product.requiresProfessionalReview,
    )
    .map((product) => ({
      id: product.slug,
      name: product.name,
      price: product.price,
      suitableHairTypes: product.suitableHairTypes,
      suitableScalpTypes: product.suitableScalpTypes,
      supportedConcerns: product.supportedConcerns,
      isColorSafe: product.isColorSafe,
      hasStrongFragrance: product.hasStrongFragrance,
      applicationArea: product.applicationArea,
    }));
  const missing: string[] = [];

  for (const hairType of hairTypes) {
    for (const scalpType of scalpTypes) {
      for (const primaryConcern of concerns) {
        const assessment: AssessmentAnswers = {
          hairType,
          scalpType,
          primaryConcern,
          isColorTreated: false,
          fragrancePreference: "AVOID_STRONG_FRAGRANCE",
          budgetMaximum: 350_000,
        };
        if (
          !products.some((product) =>
            isProductEligible(product, assessment),
          )
        ) {
          missing.push(`${hairType}/${scalpType}/${primaryConcern}`);
        }
      }
    }
  }

  assert.deepEqual(missing, []);
});

test("provides caveated candidates for colored fragrance-restricted combinations", () => {
  const products = catalogProducts
    .filter(
      (product) =>
        product.availability === "IN_STOCK" &&
        !product.requiresProfessionalReview,
    )
    .map((product) => ({
      id: product.slug,
      name: product.name,
      price: product.price,
      suitableHairTypes: product.suitableHairTypes,
      suitableScalpTypes: product.suitableScalpTypes,
      supportedConcerns: product.supportedConcerns,
      isColorSafe: product.isColorSafe,
      hasStrongFragrance: product.hasStrongFragrance,
      applicationArea: product.applicationArea,
    }));
  const missing: string[] = [];

  for (const hairType of hairTypes) {
    for (const scalpType of scalpTypes) {
      for (const primaryConcern of concerns) {
        const assessment: AssessmentAnswers = {
          hairType,
          scalpType,
          primaryConcern,
          isColorTreated: true,
          fragrancePreference: "AVOID_STRONG_FRAGRANCE",
          budgetMaximum: 700_000,
        };
        if (
          !products.some((product) =>
            isProductEligible(product, assessment),
          )
        ) {
          missing.push(`${hairType}/${scalpType}/${primaryConcern}`);
        }
      }
    }
  }

  assert.deepEqual(missing, []);
});

test("uncertain fragrance data remains eligible with an explicit caveat", () => {
  const unknownFragrance = catalogProducts.find(
    (product) => product.hasStrongFragrance === null,
  );
  assert.ok(unknownFragrance);
  const recommendationProduct = {
    id: unknownFragrance.slug,
    name: unknownFragrance.name,
    price: unknownFragrance.price,
    suitableHairTypes: unknownFragrance.suitableHairTypes,
    suitableScalpTypes: unknownFragrance.suitableScalpTypes,
    supportedConcerns: unknownFragrance.supportedConcerns,
    isColorSafe: unknownFragrance.isColorSafe,
    hasStrongFragrance: unknownFragrance.hasStrongFragrance,
    applicationArea: unknownFragrance.applicationArea,
  };
  const assessment: AssessmentAnswers = {
    hairType: unknownFragrance.suitableHairTypes[0],
    scalpType: unknownFragrance.suitableScalpTypes[0],
    primaryConcern: unknownFragrance.supportedConcerns[0],
    isColorTreated: false,
    fragrancePreference: "AVOID_STRONG_FRAGRANCE",
    budgetMaximum: unknownFragrance.price,
  };

  assert.equal(
    isProductEligible(recommendationProduct, assessment),
    true,
  );
  assert.deepEqual(
    getProductRecommendationWarnings(recommendationProduct, assessment),
    ["FRAGRANCE_UNVERIFIED"],
  );
});
