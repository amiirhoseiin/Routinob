import assert from "node:assert/strict";
import test from "node:test";
import { assessmentSchema } from "./validation";

const baseInput = {
  hairType: "WAVY",
  scalpType: "NORMAL",
  primaryConcern: "FRIZZ",
  hasSafetyWarning: "false",
  isColorTreated: "false",
  requiresIngredientReview: "false",
  fragrancePreference: "NO_PREFERENCE",
  budgetMaximum: "500000",
};

test("the compact form requires an explicit safety attestation", () => {
  const missing = assessmentSchema.safeParse({
    ...baseInput,
    hasSafetyWarning: undefined,
  });
  assert.equal(missing.success, false);

  const safe = assessmentSchema.parse(baseInput);
  assert.equal(safe.requiresProfessionalReview, false);
  assert.equal(safe.requiresIngredientReview, false);
  assert.deepEqual(safe.safetySignals, []);
});

test("the compact form fails closed for warning signs and hair loss", () => {
  const warning = assessmentSchema.parse({
    ...baseInput,
    hasSafetyWarning: "true",
  });
  assert.equal(warning.requiresProfessionalReview, true);
  assert.deepEqual(warning.safetySignals, ["OTHER_WARNING_SIGN"]);

  const hairLoss = assessmentSchema.parse({
    ...baseInput,
    primaryConcern: "HAIR_LOSS",
  });
  assert.equal(hairLoss.requiresProfessionalReview, true);
  assert.match(hairLoss.professionalReviewReason ?? "", /الگوی ریزش/);
});

test("the compact form records when ingredients need review", () => {
  const result = assessmentSchema.parse({
    ...baseInput,
    requiresIngredientReview: "true",
  });

  assert.equal(result.requiresIngredientReview, true);
});
