import type { AssessmentAnswers, RecommendationProduct } from "./types";

export function isProductEligible(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
): boolean {
  if (product.price > assessment.budgetMaximum) return false;
  if (!product.suitableHairTypes.includes(assessment.hairType)) return false;
  if (!product.suitableScalpTypes.includes(assessment.scalpType)) return false;

  if (
    assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE" &&
    product.hasStrongFragrance
  ) {
    return false;
  }

  if (assessment.isColorTreated && product.isColorSafe === false) {
    return false;
  }

  return true;
}

export function filterEligibleProducts<T extends RecommendationProduct>(
  products: T[],
  assessment: AssessmentAnswers,
): T[] {
  return products.filter((product) => isProductEligible(product, assessment));
}
