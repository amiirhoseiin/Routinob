"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/auth/session";
import { assessmentSubjectSchema } from "@/features/care-profiles/validation";
import { saveHairAssessment } from "@/features/hair-assessment/persistence";
import {
  parseAssessmentForm,
  type AssessmentFieldErrors,
} from "@/features/hair-assessment/validation";

export type AssessmentActionState = {
  message: string;
  errors?: AssessmentFieldErrors;
  subjectErrors?: {
    careProfileId?: string[];
    newProfileName?: string[];
    relationshipLabel?: string[];
  };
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

  const user = await getCurrentUser();
  let subject:
    | {
        userId: string;
        careProfileId: string;
        newProfileName: string;
        relationshipLabel: string;
      }
    | undefined;

  if (user) {
    const parsedSubject = assessmentSubjectSchema.safeParse({
      careProfileId: formData.get("careProfileId"),
      newProfileName: formData.get("newProfileName") ?? "",
      relationshipLabel: formData.get("relationshipLabel") ?? "",
    });

    if (!parsedSubject.success) {
      return {
        message: "لطفاً مشخص کنید این ارزیابی برای چه کسی است.",
        subjectErrors: parsedSubject.error.flatten().fieldErrors,
      };
    }

    subject = {
      userId: user.id,
      ...parsedSubject.data,
    };
  }

  let assessmentId: string;

  try {
    const assessment = await saveHairAssessment(parsed.data, subject);
    assessmentId = assessment.id;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "فردی با این نام از قبل در حساب شما وجود دارد.",
        subjectErrors: {
          newProfileName: ["از پروفایل موجود او استفاده کنید."],
        },
      };
    }

    console.error("Failed to save hair assessment.", error);
    return {
      message:
        "ذخیره ارزیابی انجام نشد. لطفاً اتصال پایگاه داده را بررسی و دوباره تلاش کنید.",
    };
  }

  redirect(`/hair-recommendations/${assessmentId}`);
}
