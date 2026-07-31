import { generateRecommendationExplanation } from "./explanation";
import {
  filterEligibleProducts,
  getProductRecommendationWarnings,
} from "./product-filter";
import { scoreProduct } from "./product-scoring";
import type {
  AssessmentAnswers,
  RecommendationProduct,
  ScoredProduct,
} from "./types";

export function rankProducts<T extends RecommendationProduct>(
  products: T[],
  assessment: AssessmentAnswers,
): ScoredProduct<T>[] {
  return filterEligibleProducts(products, assessment)
    .map((product) => {
      const { score, factors } = scoreProduct(product, assessment);
      return {
        product,
        score,
        factors,
        warnings: getProductRecommendationWarnings(product, assessment),
        explanation: generateRecommendationExplanation(
          product,
          assessment,
          factors,
        ),
      };
    })
    .sort(
      (first, second) =>
        second.score - first.score ||
        first.product.id.localeCompare(second.product.id, "en"),
    );
}
