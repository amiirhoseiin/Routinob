import { z } from "zod";
import {
  FRAGRANCE_PREFERENCES,
  HAIR_TYPES,
  PRIMARY_CONCERNS,
  SCALP_TYPES,
} from "./types";

const requiredEnumMessage = "لطفاً یکی از گزینه‌ها را انتخاب کنید.";

export const assessmentSchema = z.object({
  hairType: z.enum(HAIR_TYPES, { error: requiredEnumMessage }),
  scalpType: z.enum(SCALP_TYPES, { error: requiredEnumMessage }),
  primaryConcern: z.enum(PRIMARY_CONCERNS, { error: requiredEnumMessage }),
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
    .max(1_000_000_000, "حداکثر بودجه نمی‌تواند بیشتر از یک میلیارد تومان باشد."),
});

export type AssessmentFieldErrors = Partial<
  Record<keyof z.input<typeof assessmentSchema>, string[]>
>;

export function parseAssessmentForm(formData: FormData) {
  return assessmentSchema.safeParse({
    hairType: formData.get("hairType"),
    scalpType: formData.get("scalpType"),
    primaryConcern: formData.get("primaryConcern"),
    isColorTreated: formData.get("isColorTreated"),
    fragrancePreference: formData.get("fragrancePreference"),
    budgetMaximum: formData.get("budgetMaximum"),
  });
}
