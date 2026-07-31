import type {
  AssessmentAnswers,
  DerivedHairProfile,
  HairCareNeed,
} from "./types";

const concernNeedMap = {
  FRIZZ: "ANTI_FRIZZ",
  DRYNESS: "MOISTURIZING",
  DANDRUFF: "ANTI_DANDRUFF",
  HAIR_LOSS: "HAIR_LOSS_SUPPORT",
  DAMAGE: "REPAIR",
} as const satisfies Record<AssessmentAnswers["primaryConcern"], HairCareNeed>;

export function hasDamageExposure(assessment: AssessmentAnswers) {
  return (
    assessment.isBleached === true ||
    assessment.heatStylingFrequency === "THREE_PLUS_WEEKLY" ||
    assessment.specialConsiderations?.some((item) =>
      [
        "CHEMICAL_STRAIGHTENING_OR_PERM",
        "FREQUENT_SWIMMING",
      ].includes(item),
    ) === true
  );
}

export function getPrimaryRecommendationConcern(
  assessment: AssessmentAnswers,
): AssessmentAnswers["primaryConcern"] {
  return assessment.primaryConcern === "HAIR_LOSS" &&
    assessment.hairLossPattern === "BREAKAGE"
    ? "DAMAGE"
    : assessment.primaryConcern;
}

export function getEffectiveConcerns(assessment: AssessmentAnswers) {
  const concerns = new Set<AssessmentAnswers["primaryConcern"]>([
    getPrimaryRecommendationConcern(assessment),
    ...(assessment.secondaryConcerns ?? []),
  ]);

  if (assessment.hairLossPattern === "BREAKAGE") {
    concerns.delete("HAIR_LOSS");
    concerns.add("DAMAGE");
  }
  if (hasDamageExposure(assessment)) {
    concerns.add("DAMAGE");
  }

  return [...concerns];
}

export function deriveHairProfile(
  assessment: AssessmentAnswers,
): DerivedHairProfile {
  const needs: HairCareNeed[] = getEffectiveConcerns(assessment).map(
    (concern) => concernNeedMap[concern],
  );

  if (assessment.scalpType === "OILY") {
    needs.push("OIL_CONTROL");
  }

  if (assessment.scalpType === "DRY") {
    needs.push("SCALP_HYDRATION");
  }

  return {
    needs: [...new Set(needs)],
    requirements: assessment.isColorTreated ? ["COLOR_SAFE"] : [],
    restrictions:
      assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE"
        ? ["STRONG_FRAGRANCE"]
        : [],
  };
}
