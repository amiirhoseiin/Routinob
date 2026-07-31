import type {
  AssessmentAnswers,
  RecommendationProduct,
  ScoreFactor,
} from "./types";
import {
  getPrimaryRecommendationConcern,
  hasDamageExposure,
} from "./rule-engine";

export type ProductScore = {
  score: number;
  factors: ScoreFactor[];
};

export function scoreProduct(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
): ProductScore {
  let score = 0;
  const factors: ScoreFactor[] = [];
  const primaryConcern = getPrimaryRecommendationConcern(assessment);
  const normalizedSecondaryConcerns = [
    ...new Set(
      (assessment.secondaryConcerns ?? [])
        .map((concern) =>
          concern === "HAIR_LOSS" &&
          assessment.hairLossPattern === "BREAKAGE"
            ? "DAMAGE"
            : concern,
        )
        .filter((concern) => concern !== primaryConcern),
    ),
  ];

  if (product.supportedConcerns.includes(primaryConcern)) {
    score += 35;
    factors.push("PRIMARY_CONCERN");
  }

  const secondaryMatches = normalizedSecondaryConcerns.filter(
    (concern) => product.supportedConcerns.includes(concern),
  );
  if (secondaryMatches.length > 0) {
    score += Math.min(24, secondaryMatches.length * 12);
    factors.push("SECONDARY_CONCERN");
  }

  if (
    hasDamageExposure(assessment) &&
    primaryConcern !== "DAMAGE" &&
    !normalizedSecondaryConcerns.includes("DAMAGE") &&
    product.supportedConcerns.includes("DAMAGE")
  ) {
    score += 10;
    factors.push("DAMAGE_EXPOSURE");
  }

  if (
    product.applicationArea !== "LENGTHS" &&
    product.suitableScalpTypes.includes(assessment.scalpType)
  ) {
    score += 15;
    factors.push("SCALP_TYPE");
  }

  if (product.suitableHairTypes.includes(assessment.hairType)) {
    score += 10;
    factors.push("HAIR_TYPE");
  }

  if (assessment.isColorTreated && product.isColorSafe === true) {
    score += 10;
    factors.push("COLOR_SAFE");
  }

  if (
    assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE" &&
    product.hasStrongFragrance === false
  ) {
    score += 8;
    factors.push("FRAGRANCE");
  }

  if (product.price <= assessment.budgetMaximum * 0.8) {
    score += 7;
    factors.push("WITHIN_BUDGET");
  }

  return { score, factors };
}
