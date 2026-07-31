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
export const HEAT_STYLING_FREQUENCIES = [
  "RARELY_OR_NEVER",
  "ONE_TO_TWO_WEEKLY",
  "THREE_PLUS_WEEKLY",
] as const;
export const SCALP_SYMPTOMS = [
  "ITCHING",
  "FLAKING",
  "REDNESS_OR_BURNING",
  "TENDERNESS_OR_PAIN",
  "OPEN_SORE_OR_BLEEDING",
  "PUS_OR_INFECTION",
] as const;
export const HAIR_LOSS_PATTERNS = [
  "GRADUAL_DIFFUSE",
  "SUDDEN_DIFFUSE",
  "PATCHY",
  "BREAKAGE",
  "POSTPARTUM",
  "UNSURE",
] as const;
export const SPECIAL_CONSIDERATIONS = [
  "KNOWN_INGREDIENT_REACTION",
  "DIAGNOSED_SCALP_CONDITION",
  "PREGNANT_OR_BREASTFEEDING",
  "UNDER_12",
  "RECENT_SCALP_PROCEDURE",
  "CHEMICAL_STRAIGHTENING_OR_PERM",
  "EXTENSIONS_OR_PROTECTIVE_STYLE",
  "FREQUENT_SWIMMING",
] as const;
export const HAIR_SAFETY_SIGNALS = [
  "SUDDEN_OR_SEVERE_HAIR_LOSS",
  "PATCHY_HAIR_LOSS",
  "OPEN_SORE_OR_BLEEDING",
  "PUS_OR_INFECTION",
  "INTENSE_PAIN_OR_BURNING",
  "RAPIDLY_WORSENING",
  "SERIOUS_PRODUCT_REACTION",
  "DIAGNOSED_SCALP_CONDITION",
  "RECENT_SCALP_PROCEDURE",
  "OTHER_WARNING_SIGN",
] as const;
export const PRODUCT_APPLICATION_AREAS = [
  "UNKNOWN",
  "SCALP",
  "LENGTHS",
  "BOTH",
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
export type HeatStylingFrequency =
  (typeof HEAT_STYLING_FREQUENCIES)[number];
export type ScalpSymptom = (typeof SCALP_SYMPTOMS)[number];
export type HairLossPattern = (typeof HAIR_LOSS_PATTERNS)[number];
export type SpecialConsideration =
  (typeof SPECIAL_CONSIDERATIONS)[number];
export type HairSafetySignal = (typeof HAIR_SAFETY_SIGNALS)[number];
export type ProductApplicationArea =
  (typeof PRODUCT_APPLICATION_AREAS)[number];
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
  assessmentVersion?: number;
  secondaryConcerns?: PrimaryConcern[];
  isBleached?: boolean | null;
  heatStylingFrequency?: HeatStylingFrequency | null;
  scalpSymptoms?: ScalpSymptom[];
  hairLossPattern?: HairLossPattern | null;
  specialConsiderations?: SpecialConsideration[];
  safetySignals?: HairSafetySignal[];
  requiresProfessionalReview?: boolean;
  professionalReviewReason?: string | null;
  requiresIngredientReview?: boolean;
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
  hasStrongFragrance: boolean | null;
  applicationArea: ProductApplicationArea;
};

export type ScoreFactor =
  | "PRIMARY_CONCERN"
  | "SECONDARY_CONCERN"
  | "DAMAGE_EXPOSURE"
  | "SCALP_TYPE"
  | "HAIR_TYPE"
  | "COLOR_SAFE"
  | "FRAGRANCE"
  | "WITHIN_BUDGET";

export type RecommendationWarning =
  | "INGREDIENT_REVIEW_REQUIRED"
  | "COLOR_SAFETY_UNVERIFIED"
  | "FRAGRANCE_UNVERIFIED";

export type ScoredProduct<T extends RecommendationProduct = RecommendationProduct> = {
  product: T;
  score: number;
  factors: ScoreFactor[];
  warnings: RecommendationWarning[];
  explanation: string;
};
