import assert from "node:assert/strict";
import test from "node:test";
import { generateRecommendationExplanation } from "./explanation";
import {
  getProductRecommendationWarnings,
  isProductEligible,
} from "./product-filter";
import { rankProducts } from "./recommendations";
import { deriveHairProfile } from "./rule-engine";
import type {
  AssessmentAnswers,
  RecommendationProduct,
} from "./types";

const assessment: AssessmentAnswers = {
  assessmentVersion: 2,
  hairType: "CURLY",
  scalpType: "DRY",
  primaryConcern: "FRIZZ",
  secondaryConcerns: [],
  isColorTreated: true,
  isBleached: false,
  heatStylingFrequency: "RARELY_OR_NEVER",
  scalpSymptoms: [],
  hairLossPattern: null,
  specialConsiderations: [],
  fragrancePreference: "AVOID_STRONG_FRAGRANCE",
  budgetMaximum: 500_000,
  safetySignals: [],
  requiresProfessionalReview: false,
  requiresIngredientReview: false,
};

function product(
  overrides: Partial<RecommendationProduct> = {},
): RecommendationProduct {
  return {
    id: "product-base",
    name: "محصول آزمایشی",
    price: 300_000,
    suitableHairTypes: ["CURLY"],
    suitableScalpTypes: ["DRY"],
    supportedConcerns: ["FRIZZ"],
    isColorSafe: true,
    hasStrongFragrance: false,
    applicationArea: "SCALP",
    ...overrides,
  };
}

test("derives structured needs, requirements, and restrictions", () => {
  assert.deepEqual(deriveHairProfile(assessment), {
    needs: ["ANTI_FRIZZ", "SCALP_HYDRATION"],
    requirements: ["COLOR_SAFE"],
    restrictions: ["STRONG_FRAGRANCE"],
  });

  assert.deepEqual(
    deriveHairProfile({
      ...assessment,
      primaryConcern: "DANDRUFF",
      scalpType: "OILY",
      isColorTreated: false,
      fragrancePreference: "NO_PREFERENCE",
    }),
    {
      needs: ["ANTI_DANDRUFF", "OIL_CONTROL"],
      requirements: [],
      restrictions: [],
    },
  );
});

test("excludes known strong fragrance but keeps unknown claims as caveats", () => {
  assert.equal(
    isProductEligible(product({ hasStrongFragrance: true }), assessment),
    false,
  );
  assert.equal(
    isProductEligible(product({ hasStrongFragrance: null }), assessment),
    true,
  );
  assert.deepEqual(
    getProductRecommendationWarnings(
      product({ hasStrongFragrance: null }),
      assessment,
    ),
    ["FRAGRANCE_UNVERIFIED"],
  );
});

test("excludes products above the maximum budget", () => {
  assert.equal(
    isProductEligible(product({ price: 500_001 }), assessment),
    false,
  );
  assert.equal(
    isProductEligible(product({ price: 500_000 }), assessment),
    true,
  );
});

test("excludes known color conflicts but keeps unknown claims as caveats", () => {
  assert.equal(
    isProductEligible(product({ isColorSafe: false }), assessment),
    false,
  );
  assert.equal(
    isProductEligible(product({ isColorSafe: null }), assessment),
    true,
  );
  assert.deepEqual(
    getProductRecommendationWarnings(
      product({ isColorSafe: null }),
      assessment,
    ),
    ["COLOR_SAFETY_UNVERIFIED"],
  );
});

test("applies scalp compatibility only to products used on the scalp", () => {
  assert.equal(
    isProductEligible(
      product({ suitableScalpTypes: ["OILY"], applicationArea: "SCALP" }),
      assessment,
    ),
    false,
  );
  assert.equal(
    isProductEligible(
      product({
        suitableScalpTypes: ["OILY"],
        applicationArea: "LENGTHS",
      }),
      assessment,
    ),
    true,
  );
});

test("requires a match with a primary, secondary, or derived damage concern", () => {
  assert.equal(
    isProductEligible(product({ supportedConcerns: ["DANDRUFF"] }), assessment),
    false,
  );
  assert.equal(
    isProductEligible(
      product({ supportedConcerns: ["DRYNESS"] }),
      { ...assessment, secondaryConcerns: ["DRYNESS"] },
    ),
    true,
  );
  assert.equal(
    isProductEligible(
      product({ supportedConcerns: ["DAMAGE"] }),
      { ...assessment, isBleached: true },
    ),
    true,
  );
});

test("blocks medical review but ranks ingredient-review candidates with a caveat", () => {
  assert.equal(
    isProductEligible(product(), {
      ...assessment,
      requiresProfessionalReview: true,
    }),
    false,
  );
  assert.equal(
    isProductEligible(product(), {
      ...assessment,
      requiresIngredientReview: true,
    }),
    true,
  );
  assert.deepEqual(
    rankProducts([product()], {
      ...assessment,
      requiresIngredientReview: true,
    })[0].warnings,
    ["INGREDIENT_REVIEW_REQUIRED"],
  );
});

test("does not award unverified color or fragrance factors", () => {
  const [recommendation] = rankProducts(
    [
      product({
        isColorSafe: null,
        hasStrongFragrance: null,
      }),
    ],
    assessment,
  );

  assert.ok(!recommendation.factors.includes("COLOR_SAFE"));
  assert.ok(!recommendation.factors.includes("FRAGRANCE"));
  assert.deepEqual(recommendation.warnings, [
    "COLOR_SAFETY_UNVERIFIED",
    "FRAGRANCE_UNVERIFIED",
  ]);
  assert.doesNotMatch(recommendation.explanation, /ایمن بودن برای موهای رنگ‌شده/);
  assert.doesNotMatch(recommendation.explanation, /نداشتن رایحه قوی/);
});

test("orders deterministically by score and then stable product id", () => {
  const ranked = rankProducts(
    [
      product({
        id: "z-lower-score",
        applicationArea: "LENGTHS",
        price: 490_000,
      }),
      product({ id: "b-equal-score" }),
      product({ id: "a-equal-score" }),
    ],
    assessment,
  );

  assert.deepEqual(
    ranked.map(({ product: rankedProduct }) => rankedProduct.id),
    ["a-equal-score", "b-equal-score", "z-lower-score"],
  );
  assert.ok(ranked[0].score > ranked[2].score);
});

test("uses secondary concerns and damage exposure as explainable rank factors", () => {
  const secondaryRanked = rankProducts(
    [
      product({ id: "z-primary-only" }),
      product({
        id: "a-primary-and-secondary",
        supportedConcerns: ["FRIZZ", "DRYNESS"],
      }),
    ],
    { ...assessment, secondaryConcerns: ["DRYNESS"] },
  );

  assert.equal(secondaryRanked[0].product.id, "a-primary-and-secondary");
  assert.ok(secondaryRanked[0].factors.includes("SECONDARY_CONCERN"));

  const damageRanked = rankProducts(
    [
      product({ id: "z-no-damage" }),
      product({
        id: "a-damage-aware",
        supportedConcerns: ["FRIZZ", "DAMAGE"],
      }),
    ],
    { ...assessment, isBleached: true },
  );

  assert.equal(damageRanked[0].product.id, "a-damage-aware");
  assert.ok(damageRanked[0].factors.includes("DAMAGE_EXPOSURE"));
});

test("treats breakage as damage rather than scalp hair-loss support", () => {
  const breakageAssessment: AssessmentAnswers = {
    ...assessment,
    primaryConcern: "HAIR_LOSS",
    hairLossPattern: "BREAKAGE",
  };

  assert.deepEqual(deriveHairProfile(breakageAssessment).needs, [
    "REPAIR",
    "SCALP_HYDRATION",
  ]);
  assert.equal(
    isProductEligible(
      product({ supportedConcerns: ["DAMAGE"] }),
      breakageAssessment,
    ),
    true,
  );
});

test("normalizes secondary breakage before scoring products", () => {
  const ranked = rankProducts(
    [
      product({
        id: "hair-loss-support",
        supportedConcerns: ["FRIZZ", "HAIR_LOSS"],
      }),
      product({
        id: "damage-repair",
        supportedConcerns: ["FRIZZ", "DAMAGE"],
      }),
    ],
    {
      ...assessment,
      secondaryConcerns: ["HAIR_LOSS"],
      hairLossPattern: "BREAKAGE",
    },
  );

  assert.equal(ranked[0].product.id, "damage-repair");
  assert.ok(ranked[0].factors.includes("SECONDARY_CONCERN"));
  assert.ok(
    !ranked
      .find(({ product: rankedProduct }) =>
        rankedProduct.id === "hair-loss-support"
      )!
      .factors.includes("SECONDARY_CONCERN"),
  );
});

test("builds explanation from actual matched factors", () => {
  const explanation = generateRecommendationExplanation(product(), assessment, [
    "PRIMARY_CONCERN",
    "SCALP_TYPE",
    "COLOR_SAFE",
    "FRAGRANCE",
    "WITHIN_BUDGET",
  ]);

  assert.match(explanation, /کنترل وز مو/);
  assert.match(explanation, /پوست سر خشک/);
  assert.match(explanation, /ایمن بودن برای موهای رنگ‌شده/);
  assert.match(explanation, /نداشتن رایحه قوی/);
  assert.match(explanation, /محدوده بودجه/);
  assert.doesNotMatch(explanation, /عالی/);
});
