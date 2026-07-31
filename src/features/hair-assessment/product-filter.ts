import type {
  AssessmentAnswers,
  RecommendationProduct,
  RecommendationWarning,
} from "./types";
import { getEffectiveConcerns } from "./rule-engine";

export function isProductEligible(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
): boolean {
  if (!isProductCompatible(product, assessment)) return false;

  if (
    !product.supportedConcerns.some((concern) =>
      getEffectiveConcerns(assessment).includes(concern),
    )
  ) {
    return false;
  }

  return true;
}

export function isProductCompatible(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
): boolean {
  if (assessment.requiresProfessionalReview) {
    return false;
  }

  if (product.price > assessment.budgetMaximum) return false;
  if (!product.suitableHairTypes.includes(assessment.hairType)) return false;
  if (
    product.applicationArea !== "LENGTHS" &&
    !product.suitableScalpTypes.includes(assessment.scalpType)
  ) {
    return false;
  }

  if (
    assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE" &&
    product.hasStrongFragrance === true
  ) {
    return false;
  }

  if (assessment.isColorTreated && product.isColorSafe === false) {
    return false;
  }

  return true;
}

export function getProductRecommendationWarnings(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
): RecommendationWarning[] {
  const warnings: RecommendationWarning[] = [];

  if (assessment.requiresIngredientReview) {
    warnings.push("INGREDIENT_REVIEW_REQUIRED");
  }
  if (assessment.isColorTreated && product.isColorSafe === null) {
    warnings.push("COLOR_SAFETY_UNVERIFIED");
  }
  if (
    assessment.fragrancePreference === "AVOID_STRONG_FRAGRANCE" &&
    product.hasStrongFragrance === null
  ) {
    warnings.push("FRAGRANCE_UNVERIFIED");
  }

  return warnings;
}

export function filterEligibleProducts<T extends RecommendationProduct>(
  products: T[],
  assessment: AssessmentAnswers,
): T[] {
  return products.filter((product) => isProductEligible(product, assessment));
}
