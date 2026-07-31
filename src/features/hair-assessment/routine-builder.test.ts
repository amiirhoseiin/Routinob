import assert from "node:assert/strict";
import test from "node:test";
import {
  buildHairRoutine,
  getRoutineStepCategorySlugs,
  rankRoutineStepAlternatives,
  type RoutineCandidateProduct,
} from "./routine-builder";
import type { AssessmentAnswers } from "./types";

const assessment: AssessmentAnswers = {
  hairType: "WAVY",
  scalpType: "NORMAL",
  primaryConcern: "FRIZZ",
  isColorTreated: false,
  fragrancePreference: "NO_PREFERENCE",
  budgetMaximum: 500_000,
  requiresProfessionalReview: false,
};

function product(
  id: string,
  categorySlug: string,
  price: number,
  overrides: Partial<RoutineCandidateProduct> = {},
): RoutineCandidateProduct {
  return {
    id,
    name: id,
    price,
    suitableHairTypes: ["WAVY"],
    suitableScalpTypes: ["NORMAL"],
    supportedConcerns: ["FRIZZ"],
    isColorSafe: null,
    hasStrongFragrance: null,
    applicationArea: categorySlug === "conditioner" ? "LENGTHS" : "BOTH",
    category: { slug: categorySlug, name: categorySlug },
    usageInstructions: null,
    ...overrides,
  };
}

test("builds a complete ordered routine and calculates all totals", () => {
  const routine = buildHairRoutine(
    [
      product("shampoo-low", "shampoo", 200_000),
      product("shampoo-high", "shampoo", 250_000, {
        supportedConcerns: ["DRYNESS"],
      }),
      product("conditioner", "conditioner", 150_000),
      product("mask", "hair-mask", 180_000),
      product("leave-in", "leave-in", 120_000),
    ],
    assessment,
  );

  assert.equal(routine.isComplete, true);
  assert.deepEqual(
    routine.items.map((item) => item.step),
    ["CLEANSE", "CONDITION", "TREATMENT", "LEAVE_IN"],
  );
  assert.equal(routine.items[0].product.id, "shampoo-low");
  assert.equal(routine.totalPrice, 650_000);
  assert.equal(routine.requiredItemsPrice, 350_000);
});

test("adds scalp care only when hair-loss support is relevant", () => {
  const products = [
    product("shampoo", "shampoo", 200_000),
    product("conditioner", "conditioner", 150_000),
    product("tonic", "scalp-tonic", 300_000, {
      supportedConcerns: ["HAIR_LOSS"],
      applicationArea: "SCALP",
    }),
  ];

  assert.equal(
    buildHairRoutine(products, assessment).items.some(
      (item) => item.step === "SCALP_CARE",
    ),
    false,
  );
  assert.equal(
    buildHairRoutine(products, {
      ...assessment,
      primaryConcern: "HAIR_LOSS",
      hairLossPattern: "GRADUAL_DIFFUSE",
    }).items.some((item) => item.step === "SCALP_CARE"),
    true,
  );
});

test("does not build a routine behind a professional-review gate", () => {
  const routine = buildHairRoutine(
    [
      product("shampoo", "shampoo", 200_000),
      product("conditioner", "conditioner", 150_000),
    ],
    { ...assessment, requiresProfessionalReview: true },
  );

  assert.deepEqual(routine.items, []);
  assert.equal(routine.isComplete, false);
  assert.equal(routine.totalPrice, 0);
});

test("keeps routine step category families in one explicit mapping", () => {
  assert.deepEqual(getRoutineStepCategorySlugs("CLEANSE"), ["shampoo"]);
  assert.deepEqual(getRoutineStepCategorySlugs("CONDITION"), ["conditioner"]);
  assert.deepEqual(getRoutineStepCategorySlugs("TREATMENT"), ["hair-mask"]);
  assert.deepEqual(getRoutineStepCategorySlugs("LEAVE_IN"), [
    "leave-in",
    "hair-serum",
    "hair-oil",
  ]);
  assert.deepEqual(getRoutineStepCategorySlugs("SCALP_CARE"), [
    "scalp-tonic",
  ]);
});

test("ranks only strict eligible alternatives from the same step family", () => {
  const alternatives = rankRoutineStepAlternatives(
    [
      product("current", "shampoo", 200_000),
      product("b-eligible", "shampoo", 200_000),
      product("a-eligible", "shampoo", 200_000),
      product("excluded", "shampoo", 200_000),
      product("wrong-family", "conditioner", 200_000),
      product("wrong-concern", "shampoo", 200_000, {
        supportedConcerns: ["DRYNESS"],
      }),
      product("wrong-hair-type", "shampoo", 200_000, {
        suitableHairTypes: ["CURLY"],
      }),
    ],
    assessment,
    "CLEANSE",
    "current",
    new Set(["excluded"]),
    2,
  );

  assert.deepEqual(
    alternatives.map((alternative) => alternative.product.id),
    ["a-eligible", "b-eligible"],
  );
  assert.match(alternatives[0].explanation, /کنترل وز مو/);
  assert.ok(alternatives[0].factors.includes("PRIMARY_CONCERN"));
});

test("accepts every category in the leave-in family and honors step inclusion", () => {
  const alternatives = rankRoutineStepAlternatives(
    [
      product("a-leave-in", "leave-in", 150_000),
      product("b-serum", "hair-serum", 150_000),
      product("c-oil", "hair-oil", 150_000),
      product("d-mask", "hair-mask", 150_000),
    ],
    assessment,
    "LEAVE_IN",
    "current",
    new Set(),
    10,
  );

  assert.deepEqual(
    alternatives.map((alternative) => alternative.product.id),
    ["a-leave-in", "b-serum", "c-oil"],
  );
  assert.deepEqual(
    rankRoutineStepAlternatives(
      [product("tonic", "scalp-tonic", 150_000)],
      assessment,
      "SCALP_CARE",
      "current",
    ),
    [],
  );
});

test("keeps compatible routine construction deterministic", () => {
  const routine = buildHairRoutine(
    [
      product("z-compatible", "shampoo", 200_000, {
        supportedConcerns: ["DRYNESS"],
      }),
      product("a-compatible", "shampoo", 200_000, {
        supportedConcerns: ["DRYNESS"],
      }),
      product("conditioner", "conditioner", 150_000),
    ],
    assessment,
  );

  assert.equal(routine.isComplete, true);
  assert.equal(routine.items[0].product.id, "a-compatible");
  assert.deepEqual(
    rankRoutineStepAlternatives(
      [product("not-strict", "shampoo", 200_000, {
        supportedConcerns: ["DRYNESS"],
      })],
      assessment,
      "CLEANSE",
      "current",
    ),
    [],
  );
});
