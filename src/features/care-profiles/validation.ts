import { z } from "zod";

const profileNameSchema = z
  .string()
  .trim()
  .min(2, "نام باید حداقل ۲ کاراکتر باشد.")
  .max(60, "نام نمی‌تواند بیشتر از ۶۰ کاراکتر باشد.");

const relationshipSchema = z
  .string()
  .trim()
  .max(40, "عنوان نسبت نمی‌تواند بیشتر از ۴۰ کاراکتر باشد.")
  .optional()
  .default("");

export const careProfileSchema = z.object({
  name: profileNameSchema,
  relationshipLabel: relationshipSchema,
});

export const profileDetailsSchema = careProfileSchema.extend({
  experienceNotes: z
    .string()
    .trim()
    .max(2000, "یادداشت تجربه‌ها نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.")
    .optional()
    .default(""),
});

export const assessmentSubjectSchema = z
  .object({
    careProfileId: z.string().trim().min(1, "شخص موردنظر را انتخاب کنید."),
    newProfileName: z.string().trim().optional().default(""),
    relationshipLabel: relationshipSchema,
  })
  .superRefine((data, context) => {
    if (
      data.careProfileId === "new" &&
      (data.newProfileName.length < 2 || data.newProfileName.length > 60)
    ) {
      context.addIssue({
        code: "custom",
        path: ["newProfileName"],
        message: "نام این فرد باید بین ۲ تا ۶۰ کاراکتر باشد.",
      });
    }
  });
