"use server";

import { redirect } from "next/navigation";
import { saveHairAssessment } from "@/features/hair-assessment/persistence";
import {
  parseAssessmentForm,
  type AssessmentFieldErrors,
} from "@/features/hair-assessment/validation";

export type AssessmentActionState = {
  message: string;
  errors?: AssessmentFieldErrors;
};

export const initialAssessmentState: AssessmentActionState = {
  message: "",
};

export async function submitHairAssessment(
  _previousState: AssessmentActionState,
  formData: FormData,
): Promise<AssessmentActionState> {
  const parsed = parseAssessmentForm(formData);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      message: "لطفاً خطاهای فرم را برطرف کنید.",
      errors,
    };
  }

  let assessmentId: string;

  try {
    const assessment = await saveHairAssessment(parsed.data);
    assessmentId = assessment.id;
  } catch (error) {
    console.error("Failed to save hair assessment.", error);
    return {
      message:
        "ذخیره ارزیابی انجام نشد. لطفاً اتصال پایگاه داده را بررسی و دوباره تلاش کنید.",
    };
  }

  redirect(`/hair-recommendations/${assessmentId}`);
}
