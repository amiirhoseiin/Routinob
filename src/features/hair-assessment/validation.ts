import { z } from "zod";
import {
  FRAGRANCE_PREFERENCES,
  HAIR_LOSS_PATTERNS,
  HAIR_SAFETY_SIGNALS,
  HAIR_TYPES,
  HEAT_STYLING_FREQUENCIES,
  PRIMARY_CONCERNS,
  SCALP_SYMPTOMS,
  SCALP_TYPES,
  SPECIAL_CONSIDERATIONS,
} from "./types";

const requiredEnumMessage = "لطفاً یکی از گزینه‌ها را انتخاب کنید.";

const assessmentCoreSchema = z.object({
  hairType: z.enum(HAIR_TYPES, { error: requiredEnumMessage }),
  scalpType: z.enum(SCALP_TYPES, { error: requiredEnumMessage }),
  primaryConcern: z.enum(PRIMARY_CONCERNS, {
    error: requiredEnumMessage,
  }),
  isColorTreated: z
    .enum(["true", "false"], { error: requiredEnumMessage })
    .transform((value) => value === "true"),
  fragrancePreference: z.enum(FRAGRANCE_PREFERENCES, {
    error: requiredEnumMessage,
  }),
  budgetMaximum: z.coerce
    .number({ error: "حداکثر بودجه باید عدد باشد." })
    .finite("حداکثر بودجه معتبر نیست.")
    .positive("حداکثر بودجه باید بیشتر از صفر باشد.")
    .max(
      1_000_000_000,
      "حداکثر بودجه نمی‌تواند بیشتر از یک میلیارد تومان باشد.",
    ),
});

export const assessmentSchema = assessmentCoreSchema
  .extend({
    hasSafetyWarning: z
      .enum(["true", "false"], { error: requiredEnumMessage })
      .transform((value) => value === "true"),
    requiresIngredientReview: z
      .enum(["true", "false"], { error: requiredEnumMessage })
      .transform((value) => value === "true"),
  })
  .transform(({ hasSafetyWarning, ...answers }) => {
    const needsHairLossClarification =
      answers.primaryConcern === "HAIR_LOSS";
    const requiresProfessionalReview =
      hasSafetyWarning || needsHairLossClarification;

    return {
      ...answers,
      assessmentVersion: 1,
      safetySignals: hasSafetyWarning
        ? ["OTHER_WARNING_SIGN" as const]
        : [],
      requiresProfessionalReview,
      professionalReviewReason: hasSafetyWarning
        ? "یک یا چند نشانه هشدار در فرم کوتاه گزارش شده است."
        : needsHairLossClarification
          ? "برای پیشنهاد مرتبط با ریزش، ابتدا باید الگوی ریزش در گفت‌وگوی تطبیقی مشخص شود."
          : null,
    };
  });

export type AssessmentFieldErrors = Partial<
  Record<keyof z.input<typeof assessmentSchema>, string[]>
>;

export const conversationalAssessmentSchema = assessmentCoreSchema
  .extend({
    secondaryConcerns: z
      .array(z.enum(PRIMARY_CONCERNS))
      .max(PRIMARY_CONCERNS.length),
    isBleached: z
      .enum(["true", "false"], { error: requiredEnumMessage })
      .transform((value) => value === "true"),
    heatStylingFrequency: z.enum(HEAT_STYLING_FREQUENCIES, {
      error: requiredEnumMessage,
    }),
    scalpSymptoms: z
      .array(z.enum(SCALP_SYMPTOMS))
      .max(SCALP_SYMPTOMS.length),
    hairLossPattern: z
      .union([z.enum(HAIR_LOSS_PATTERNS), z.literal("")])
      .transform((value) => value || null),
    specialConsiderations: z
      .array(z.enum(SPECIAL_CONSIDERATIONS))
      .max(SPECIAL_CONSIDERATIONS.length),
    safetySignals: z
      .array(z.enum(HAIR_SAFETY_SIGNALS))
      .max(HAIR_SAFETY_SIGNALS.length),
  })
  .superRefine((answers, context) => {
    const hasHairLoss =
      answers.primaryConcern === "HAIR_LOSS" ||
      answers.secondaryConcerns.includes("HAIR_LOSS");

    if (hasHairLoss && !answers.hairLossPattern) {
      context.addIssue({
        code: "custom",
        path: ["hairLossPattern"],
        message: "لطفاً الگوی ریزش یا شکستگی را مشخص کنید.",
      });
    }

    if (answers.isColorTreated && typeof answers.isBleached !== "boolean") {
      context.addIssue({
        code: "custom",
        path: ["isBleached"],
        message: "لطفاً وضعیت دکلره را مشخص کنید.",
      });
    }
  })
  .transform((answers) => ({
    ...answers,
    assessmentVersion: 2,
    secondaryConcerns: [
      ...new Set(
        answers.secondaryConcerns.filter(
          (concern) => concern !== answers.primaryConcern,
        ),
      ),
    ],
    scalpSymptoms: [...new Set(answers.scalpSymptoms)],
    specialConsiderations: [...new Set(answers.specialConsiderations)],
    safetySignals: [...new Set(answers.safetySignals)],
    isBleached: answers.isColorTreated ? answers.isBleached : false,
    hairLossPattern:
      answers.primaryConcern === "HAIR_LOSS" ||
      answers.secondaryConcerns.includes("HAIR_LOSS")
        ? answers.hairLossPattern
        : null,
  }));

export type ConversationalAssessmentFieldErrors = Partial<
  Record<
    keyof z.input<typeof conversationalAssessmentSchema>,
    string[]
  >
>;

export function parseAssessmentForm(formData: FormData) {
  return assessmentSchema.safeParse({
    hairType: formData.get("hairType"),
    scalpType: formData.get("scalpType"),
    primaryConcern: formData.get("primaryConcern"),
    hasSafetyWarning: formData.get("hasSafetyWarning"),
    isColorTreated: formData.get("isColorTreated"),
    requiresIngredientReview: formData.get(
      "requiresIngredientReview",
    ),
    fragrancePreference: formData.get("fragrancePreference"),
    budgetMaximum: formData.get("budgetMaximum"),
  });
}

export function parseConversationalAssessmentForm(formData: FormData) {
  return conversationalAssessmentSchema.safeParse({
    hairType: formData.get("hairType"),
    scalpType: formData.get("scalpType"),
    primaryConcern: formData.get("primaryConcern"),
    secondaryConcerns: formData.getAll("secondaryConcerns"),
    isColorTreated: formData.get("isColorTreated"),
    isBleached: formData.get("isBleached"),
    heatStylingFrequency: formData.get("heatStylingFrequency"),
    scalpSymptoms: formData.getAll("scalpSymptoms"),
    hairLossPattern: formData.get("hairLossPattern") ?? "",
    specialConsiderations: formData.getAll("specialConsiderations"),
    safetySignals: formData.getAll("safetySignals"),
    fragrancePreference: formData.get("fragrancePreference"),
    budgetMaximum: formData.get("budgetMaximum"),
  });
}
