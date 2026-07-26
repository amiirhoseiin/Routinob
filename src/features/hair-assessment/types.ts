export const HAIR_TYPES = ["STRAIGHT", "WAVY", "CURLY"] as const;
export const SCALP_TYPES = ["DRY", "NORMAL", "OILY"] as const;
export const PRIMARY_CONCERNS = [
  "FRIZZ",
  "DRYNESS",
  "DANDRUFF",
  "HAIR_LOSS",
  "DAMAGE",
] as const;
export const FRAGRANCE_PREFERENCES = [
  "NO_PREFERENCE",
  "AVOID_STRONG_FRAGRANCE",
] as const;

export const HAIR_CARE_NEEDS = [
  "ANTI_FRIZZ",
  "MOISTURIZING",
  "ANTI_DANDRUFF",
  "HAIR_LOSS_SUPPORT",
  "REPAIR",
  "OIL_CONTROL",
  "SCALP_HYDRATION",
] as const;

export const PRODUCT_REQUIREMENTS = ["COLOR_SAFE"] as const;
export const PRODUCT_RESTRICTIONS = ["STRONG_FRAGRANCE"] as const;

export type HairType = (typeof HAIR_TYPES)[number];
export type ScalpType = (typeof SCALP_TYPES)[number];
export type PrimaryConcern = (typeof PRIMARY_CONCERNS)[number];
export type FragrancePreference = (typeof FRAGRANCE_PREFERENCES)[number];
export type HairCareNeed = (typeof HAIR_CARE_NEEDS)[number];
export type ProductRequirement = (typeof PRODUCT_REQUIREMENTS)[number];
export type ProductRestriction = (typeof PRODUCT_RESTRICTIONS)[number];

export type AssessmentAnswers = {
  hairType: HairType;
  scalpType: ScalpType;
  primaryConcern: PrimaryConcern;
  isColorTreated: boolean;
  fragrancePreference: FragrancePreference;
  budgetMaximum: number;
};

export type DerivedHairProfile = {
  needs: HairCareNeed[];
  requirements: ProductRequirement[];
  restrictions: ProductRestriction[];
};

export type RecommendationProduct = {
  id: string;
  name: string;
  price: number;
  suitableHairTypes: HairType[];
  suitableScalpTypes: ScalpType[];
  supportedConcerns: PrimaryConcern[];
  isColorSafe: boolean | null;
  hasStrongFragrance: boolean;
};

export type ScoreFactor =
  | "PRIMARY_CONCERN"
  | "SCALP_TYPE"
  | "HAIR_TYPE"
  | "COLOR_SAFE"
  | "FRAGRANCE"
  | "WITHIN_BUDGET";

export type ScoredProduct<T extends RecommendationProduct = RecommendationProduct> = {
  product: T;
  score: number;
  factors: ScoreFactor[];
  explanation: string;
};
