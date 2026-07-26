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

export function deriveHairProfile(
  assessment: AssessmentAnswers,
): DerivedHairProfile {
  const needs: HairCareNeed[] = [concernNeedMap[assessment.primaryConcern]];

  if (assessment.scalpType === "OILY") {
    needs.push("OIL_CONTROL");
  }

  if (assessment.scalpType === "DRY") {
    needs.push("SCALP_HYDRATION");
  }

  return {
    needs,
    requirements: assessment.isColorTreated ? ["COLOR_SAFE"] : [],
    restrictions:
      assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE"
        ? ["STRONG_FRAGRANCE"]
        : [],
  };
}
