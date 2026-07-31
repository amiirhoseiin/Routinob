import type { AssessmentAnswers } from "./types";

export type AdaptiveHairProfileSnapshot = {
  assessmentVersion: number;
  isColorTreated: boolean | null;
  secondaryConcerns: NonNullable<AssessmentAnswers["secondaryConcerns"]>;
  isBleached: boolean | null;
  heatStylingFrequency: AssessmentAnswers["heatStylingFrequency"];
  scalpSymptoms: NonNullable<AssessmentAnswers["scalpSymptoms"]>;
  hairLossPattern: AssessmentAnswers["hairLossPattern"];
  specialConsiderations: NonNullable<
    AssessmentAnswers["specialConsiderations"]
  >;
  safetySignals: NonNullable<AssessmentAnswers["safetySignals"]>;
  requiresProfessionalReview: boolean;
  professionalReviewReason: string | null;
  requiresIngredientReview: boolean;
};

const ingredientReviewConsiderations = new Set<
  NonNullable<AssessmentAnswers["specialConsiderations"]>[number]
>(["KNOWN_INGREDIENT_REACTION", "PREGNANT_OR_BREASTFEEDING", "UNDER_12"]);

/**
 * The compact v1 questionnaire does not collect adaptive or safety fields.
 * When it edits a v2 profile, preserve those confirmed facts instead of
 * silently replacing them with empty arrays and false flags.
 */
export function mergeLegacyAnswersWithAdaptiveProfile(
  answers: AssessmentAnswers,
  existing: AdaptiveHairProfileSnapshot | null,
): AssessmentAnswers {
  if (
    (answers.assessmentVersion ?? 1) >= 2 ||
    !existing ||
    existing.assessmentVersion < 2
  ) {
    return answers;
  }

  const secondaryConcerns = existing.secondaryConcerns.filter(
    (concern) => concern !== answers.primaryConcern,
  );
  const hasHairLoss =
    answers.primaryConcern === "HAIR_LOSS" ||
    secondaryConcerns.includes("HAIR_LOSS");
  const newSafetySignals = answers.safetySignals ?? [];
  const needsNewProfessionalReview = Boolean(
    answers.requiresProfessionalReview &&
      (newSafetySignals.length > 0 || !existing.hairLossPattern),
  );
  const requiresProfessionalReview =
    existing.requiresProfessionalReview || needsNewProfessionalReview;
  const hasIngredientReviewAnswer =
    typeof answers.requiresIngredientReview === "boolean";
  const requiresIngredientReview = hasIngredientReviewAnswer
    ? Boolean(answers.requiresIngredientReview)
    : existing.requiresIngredientReview;
  const specialConsiderations =
    hasIngredientReviewAnswer && !requiresIngredientReview
      ? existing.specialConsiderations.filter(
          (consideration) =>
            !ingredientReviewConsiderations.has(consideration),
        )
      : existing.specialConsiderations;

  return {
    ...answers,
    assessmentVersion: existing.assessmentVersion,
    secondaryConcerns,
    isBleached: answers.isColorTreated
      ? existing.isColorTreated
        ? existing.isBleached
        : null
      : false,
    heatStylingFrequency: existing.heatStylingFrequency,
    scalpSymptoms: existing.scalpSymptoms,
    hairLossPattern: hasHairLoss ? existing.hairLossPattern : null,
    specialConsiderations,
    safetySignals: [
      ...new Set([...existing.safetySignals, ...newSafetySignals]),
    ],
    requiresProfessionalReview,
    professionalReviewReason: needsNewProfessionalReview
      ? answers.professionalReviewReason ??
        existing.professionalReviewReason
      : existing.professionalReviewReason,
    requiresIngredientReview,
  };
}
