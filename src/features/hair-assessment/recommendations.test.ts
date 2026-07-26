import assert from "node:assert/strict";
import test from "node:test";
import { generateRecommendationExplanation } from "./explanation";
import { isProductEligible } from "./product-filter";
import { rankProducts } from "./recommendations";
import { deriveHairProfile } from "./rule-engine";
import type {
  AssessmentAnswers,
  RecommendationProduct,
} from "./types";

const assessment: AssessmentAnswers = {
  hairType: "CURLY",
  scalpType: "DRY",
  primaryConcern: "FRIZZ",
  isColorTreated: true,
  fragrancePreference: "AVOID_STRONG_FRAGRANCE",
  budgetMaximum: 500_000,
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

test("excludes products with strong fragrance when it is restricted", () => {
  assert.equal(
    isProductEligible(product({ hasStrongFragrance: true }), assessment),
    false,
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

test("excludes explicitly non-color-safe products for color-treated hair", () => {
  assert.equal(
    isProductEligible(product({ isColorSafe: false }), assessment),
    false,
  );
  assert.equal(
    isProductEligible(product({ isColorSafe: null }), assessment),
    true,
  );
});

test("orders deterministically by score and then stable product id", () => {
  const ranked = rankProducts(
    [
      product({
        id: "z-lower-score",
        supportedConcerns: ["DRYNESS"],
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
