import assert from "node:assert/strict";
import test from "node:test";
import {
  mergeLegacyAnswersWithAdaptiveProfile,
  type AdaptiveHairProfileSnapshot,
} from "./assessment-versioning";
import type { AssessmentAnswers } from "./types";

const legacyAnswers: AssessmentAnswers = {
  hairType: "WAVY",
  scalpType: "NORMAL",
  primaryConcern: "FRIZZ",
  isColorTreated: false,
  fragrancePreference: "NO_PREFERENCE",
  budgetMaximum: 500_000,
};

const adaptiveProfile: AdaptiveHairProfileSnapshot = {
  assessmentVersion: 2,
  isColorTreated: true,
  secondaryConcerns: ["FRIZZ", "HAIR_LOSS"],
  isBleached: true,
  heatStylingFrequency: "THREE_PLUS_WEEKLY",
  scalpSymptoms: ["OPEN_SORE_OR_BLEEDING"],
  hairLossPattern: "SUDDEN_DIFFUSE",
  specialConsiderations: ["KNOWN_INGREDIENT_REACTION"],
  safetySignals: [
    "OPEN_SORE_OR_BLEEDING",
    "SUDDEN_OR_SEVERE_HAIR_LOSS",
  ],
  requiresProfessionalReview: true,
  professionalReviewReason: "زخم باز یا ریزش ناگهانی",
  requiresIngredientReview: true,
};

test("a v1 fallback form cannot erase confirmed v2 safety data", () => {
  const merged = mergeLegacyAnswersWithAdaptiveProfile(
    legacyAnswers,
    adaptiveProfile,
  );

  assert.equal(merged.assessmentVersion, 2);
  assert.deepEqual(merged.secondaryConcerns, ["HAIR_LOSS"]);
  assert.equal(merged.isBleached, false);
  assert.equal(merged.hairLossPattern, "SUDDEN_DIFFUSE");
  assert.deepEqual(merged.scalpSymptoms, ["OPEN_SORE_OR_BLEEDING"]);
  assert.deepEqual(
    merged.specialConsiderations,
    ["KNOWN_INGREDIENT_REACTION"],
  );
  assert.equal(merged.requiresProfessionalReview, true);
  assert.equal(merged.requiresIngredientReview, true);
});

test("confirmed v2 answers replace the previous v2 snapshot", () => {
  const currentAnswers: AssessmentAnswers = {
    ...legacyAnswers,
    assessmentVersion: 2,
    scalpSymptoms: [],
    secondaryConcerns: [],
    specialConsiderations: [],
    safetySignals: [],
    requiresProfessionalReview: false,
    requiresIngredientReview: false,
  };

  assert.equal(
    mergeLegacyAnswersWithAdaptiveProfile(
      currentAnswers,
      adaptiveProfile,
    ),
    currentAnswers,
  );
});

test("new compact-form safety answers are added to an existing safe profile", () => {
  const previouslySafeProfile: AdaptiveHairProfileSnapshot = {
    ...adaptiveProfile,
    secondaryConcerns: [],
    scalpSymptoms: [],
    hairLossPattern: null,
    specialConsiderations: [],
    safetySignals: [],
    requiresProfessionalReview: false,
    professionalReviewReason: null,
    requiresIngredientReview: false,
  };
  const merged = mergeLegacyAnswersWithAdaptiveProfile(
    {
      ...legacyAnswers,
      safetySignals: ["OTHER_WARNING_SIGN"],
      requiresProfessionalReview: true,
      professionalReviewReason:
        "یک یا چند نشانه هشدار در فرم کوتاه گزارش شده است.",
      requiresIngredientReview: true,
    },
    previouslySafeProfile,
  );

  assert.deepEqual(merged.safetySignals, ["OTHER_WARNING_SIGN"]);
  assert.equal(merged.requiresProfessionalReview, true);
  assert.equal(merged.requiresIngredientReview, true);
  assert.match(merged.professionalReviewReason ?? "", /نشانه هشدار/);
});

test("an explicit compact-form no clears a stale ingredient-review gate", () => {
  const merged = mergeLegacyAnswersWithAdaptiveProfile(
    {
      ...legacyAnswers,
      requiresIngredientReview: false,
    },
    {
      ...adaptiveProfile,
      specialConsiderations: [
        "KNOWN_INGREDIENT_REACTION",
        "FREQUENT_SWIMMING",
      ],
    },
  );

  assert.equal(merged.requiresIngredientReview, false);
  assert.deepEqual(merged.specialConsiderations, ["FREQUENT_SWIMMING"]);
});

test("known hair-loss pattern satisfies the compact form clarification gate", () => {
  const knownHairLossProfile: AdaptiveHairProfileSnapshot = {
    ...adaptiveProfile,
    secondaryConcerns: [],
    scalpSymptoms: [],
    hairLossPattern: "GRADUAL_DIFFUSE",
    specialConsiderations: [],
    safetySignals: [],
    requiresProfessionalReview: false,
    professionalReviewReason: null,
    requiresIngredientReview: false,
  };
  const merged = mergeLegacyAnswersWithAdaptiveProfile(
    {
      ...legacyAnswers,
      primaryConcern: "HAIR_LOSS",
      requiresProfessionalReview: true,
      professionalReviewReason:
        "برای پیشنهاد مرتبط با ریزش، ابتدا باید الگوی ریزش مشخص شود.",
    },
    knownHairLossProfile,
  );

  assert.equal(merged.hairLossPattern, "GRADUAL_DIFFUSE");
  assert.equal(merged.requiresProfessionalReview, false);
  assert.equal(merged.professionalReviewReason, null);
});
