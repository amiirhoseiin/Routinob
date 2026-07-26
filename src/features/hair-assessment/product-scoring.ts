import type {
  AssessmentAnswers,
  RecommendationProduct,
  ScoreFactor,
} from "./types";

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

  if (product.supportedConcerns.includes(assessment.primaryConcern)) {
    score += 30;
    factors.push("PRIMARY_CONCERN");
  }

  if (product.suitableScalpTypes.includes(assessment.scalpType)) {
    score += 20;
    factors.push("SCALP_TYPE");
  }

  if (product.suitableHairTypes.includes(assessment.hairType)) {
    score += 15;
    factors.push("HAIR_TYPE");
  }

  if (assessment.isColorTreated && product.isColorSafe === true) {
    score += 15;
    factors.push("COLOR_SAFE");
  }

  if (
    assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE" &&
    !product.hasStrongFragrance
  ) {
    score += 10;
    factors.push("FRAGRANCE");
  }

  if (product.price <= assessment.budgetMaximum * 0.8) {
    score += 10;
    factors.push("WITHIN_BUDGET");
  }

  return { score, factors };
}
