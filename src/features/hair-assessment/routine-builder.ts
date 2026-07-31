import { generateRecommendationExplanation } from "./explanation";
import {
  getProductRecommendationWarnings,
  isProductCompatible,
} from "./product-filter";
import { scoreProduct } from "./product-scoring";
import { rankProducts } from "./recommendations";
import { getEffectiveConcerns, hasDamageExposure } from "./rule-engine";
import type {
  AssessmentAnswers,
  RecommendationProduct,
  RecommendationWarning,
  ScoredProduct,
  ScoreFactor,
} from "./types";

export const HAIR_ROUTINE_BUILDER_VERSION = 1;

export type HairRoutineStep =
  | "CLEANSE"
  | "CONDITION"
  | "TREATMENT"
  | "LEAVE_IN"
  | "SCALP_CARE";

export const HAIR_ROUTINE_STEP_CATEGORY_SLUGS = {
  CLEANSE: ["shampoo"],
  CONDITION: ["conditioner"],
  TREATMENT: ["hair-mask"],
  LEAVE_IN: ["leave-in", "hair-serum", "hair-oil"],
  SCALP_CARE: ["scalp-tonic"],
} as const satisfies Record<HairRoutineStep, readonly string[]>;

export type RoutineCandidateProduct = RecommendationProduct & {
  category: {
    slug: string;
    name: string;
  };
  usageInstructions?: string | null;
};

export type BuiltHairRoutineItem<
  T extends RoutineCandidateProduct = RoutineCandidateProduct,
> = {
  step: HairRoutineStep;
  position: number;
  title: string;
  role: string;
  frequency: string;
  isRequired: boolean;
  product: T;
  score: number;
  factors: ScoreFactor[];
  warnings: RecommendationWarning[];
  explanation: string;
};

export type BuiltHairRoutine<
  T extends RoutineCandidateProduct = RoutineCandidateProduct,
> = {
  version: number;
  isComplete: boolean;
  items: BuiltHairRoutineItem<T>[];
  totalPrice: number;
  requiredItemsPrice: number;
};

type RoutineStepDefinition = Omit<
  BuiltHairRoutineItem,
  "product" | "score" | "factors" | "warnings" | "explanation"
> & {
  include: (assessment: AssessmentAnswers) => boolean;
};

const always = () => true;

const routineSteps: RoutineStepDefinition[] = [
  {
    step: "CLEANSE",
    position: 1,
    title: "شست‌وشو",
    role: "پاک‌سازی مو و پوست سر و آماده‌کردن روتین",
    frequency: "در هر نوبت شست‌وشو",
    isRequired: true,
    include: always,
  },
  {
    step: "CONDITION",
    position: 2,
    title: "نرم‌کننده",
    role: "کاهش گره و محافظت از ساقه پس از شامپو",
    frequency: "پس از هر بار شامپو",
    isRequired: true,
    include: always,
  },
  {
    step: "TREATMENT",
    position: 3,
    title: "مراقبت عمیق",
    role: "تقویت رطوبت یا ترمیم ساقه در روزهای نیاز",
    frequency: "هفته‌ای ۱ تا ۲ بار، به‌جای نرم‌کننده",
    isRequired: false,
    include: (assessment) =>
      hasDamageExposure(assessment) ||
      getEffectiveConcerns(assessment).some((concern) =>
        ["FRIZZ", "DRYNESS", "DAMAGE"].includes(concern),
      ),
  },
  {
    step: "LEAVE_IN",
    position: 4,
    title: "مراقبت بدون آبکشی",
    role: "محافظت و کنترل ظاهر ساقه تا شست‌وشوی بعدی",
    frequency: "پس از حمام روی ساقه نم‌دار یا خشک",
    isRequired: false,
    include: (assessment) =>
      hasDamageExposure(assessment) ||
      getEffectiveConcerns(assessment).some((concern) =>
        ["FRIZZ", "DRYNESS", "DAMAGE"].includes(concern),
      ),
  },
  {
    step: "SCALP_CARE",
    position: 5,
    title: "مراقبت پوست سر",
    role: "مراقبت هدفمند از پوست سر یا ریشه",
    frequency: "طبق دستور محصول روی پوست سر تمیز",
    isRequired: false,
    include: (assessment) =>
      getEffectiveConcerns(assessment).includes("HAIR_LOSS"),
  },
];

function getRoutineStepDefinition(step: HairRoutineStep) {
  return routineSteps.find((definition) => definition.step === step);
}

export function getRoutineStepCategorySlugs(
  step: HairRoutineStep,
): readonly string[] {
  return HAIR_ROUTINE_STEP_CATEGORY_SLUGS[step];
}

function isProductInRoutineStep(
  product: RoutineCandidateProduct,
  step: HairRoutineStep,
) {
  return getRoutineStepCategorySlugs(step).some(
    (categorySlug) => categorySlug === product.category.slug,
  );
}

export function rankRoutineStepAlternatives<
  T extends RoutineCandidateProduct,
>(
  products: T[],
  assessment: AssessmentAnswers,
  step: HairRoutineStep,
  currentProductId: string,
  excludedProductIds: ReadonlySet<string> = new Set(),
  limit = 3,
): ScoredProduct<T>[] {
  const definition = getRoutineStepDefinition(step);

  if (!definition?.include(assessment) || limit <= 0) return [];

  return rankProducts(
    products.filter(
      (product) =>
        product.id !== currentProductId &&
        !excludedProductIds.has(product.id) &&
        isProductInRoutineStep(product, step),
    ),
    assessment,
  ).slice(0, Math.floor(limit));
}

export function buildHairRoutine<T extends RoutineCandidateProduct>(
  products: T[],
  assessment: AssessmentAnswers,
): BuiltHairRoutine<T> {
  const rankedCompatibleProducts = products
    .filter((product) => isProductCompatible(product, assessment))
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

  const items = routineSteps.flatMap((definition) => {
    if (!definition.include(assessment)) return [];

    const match = rankedCompatibleProducts.find((candidate) =>
      isProductInRoutineStep(candidate.product, definition.step),
    );
    if (!match) return [];

    return [
      {
        step: definition.step,
        position: definition.position,
        title: definition.title,
        role: definition.role,
        frequency: definition.frequency,
        isRequired: definition.isRequired,
        ...match,
      },
    ];
  });
  const requiredSteps = routineSteps.filter((step) => step.isRequired);
  const presentRequiredSteps = new Set(
    items.filter((item) => item.isRequired).map((item) => item.step),
  );

  return {
    version: HAIR_ROUTINE_BUILDER_VERSION,
    isComplete: requiredSteps.every((step) =>
      presentRequiredSteps.has(step.step),
    ),
    items,
    totalPrice: items.reduce((total, item) => total + item.product.price, 0),
    requiredItemsPrice: items
      .filter((item) => item.isRequired)
      .reduce((total, item) => total + item.product.price, 0),
  };
}
