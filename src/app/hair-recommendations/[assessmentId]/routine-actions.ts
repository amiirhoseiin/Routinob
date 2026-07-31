"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/features/auth/session";
import { getHairAssessment } from "@/features/hair-assessment/persistence";
import { getActiveRecommendationProducts } from "@/features/hair-assessment/product-repository";
import { buildHairRoutine } from "@/features/hair-assessment/routine-builder";
import { saveHairRoutineSelection } from "@/features/hair-assessment/routine-repository";
import type { AssessmentAnswers } from "@/features/hair-assessment/types";

const routineSelectionSchema = z.object({
  assessmentId: z.string().min(1),
  selectedProductIds: z.array(z.string().min(1)).max(10),
});

export type RoutineSelectionActionState = {
  message: string;
  success?: boolean;
};

export async function saveRecommendedHairRoutine(
  _previousState: RoutineSelectionActionState,
  formData: FormData,
): Promise<RoutineSelectionActionState> {
  const parsed = routineSelectionSchema.safeParse({
    assessmentId: formData.get("assessmentId"),
    selectedProductIds: formData.getAll("selectedProductIds"),
  });

  if (!parsed.success) {
    return { message: "انتخاب‌های روتین معتبر نیستند." };
  }

  const [assessment, currentUser] = await Promise.all([
    getHairAssessment(parsed.data.assessmentId),
    getCurrentUser(),
  ]);

  if (
    !assessment ||
    (assessment.careProfile &&
      assessment.careProfile.userId !== currentUser?.id)
  ) {
    return { message: "این ارزیابی در دسترس نیست." };
  }
  if (assessment.requiresProfessionalReview) {
    return {
      message:
        "تا زمان بررسی تخصصی، امکان ساخت و ذخیره روتین محصول وجود ندارد.",
    };
  }

  const answers: AssessmentAnswers = {
    hairType: assessment.hairType,
    scalpType: assessment.scalpType,
    primaryConcern: assessment.primaryConcern,
    isColorTreated: assessment.isColorTreated,
    fragrancePreference: assessment.fragrancePreference,
    budgetMaximum: Number(assessment.budgetMaximum),
    assessmentVersion: assessment.assessmentVersion,
    secondaryConcerns: assessment.secondaryConcerns,
    isBleached: assessment.isBleached,
    heatStylingFrequency: assessment.heatStylingFrequency,
    scalpSymptoms: assessment.scalpSymptoms,
    hairLossPattern: assessment.hairLossPattern,
    specialConsiderations: assessment.specialConsiderations,
    safetySignals: assessment.safetySignals,
    requiresProfessionalReview: assessment.requiresProfessionalReview,
    professionalReviewReason: assessment.professionalReviewReason,
    requiresIngredientReview: assessment.requiresIngredientReview,
  };
  const products = await getActiveRecommendationProducts();
  const routine = buildHairRoutine(
    products.map((product) => ({
      ...product,
      price: Number(product.price),
    })),
    answers,
  );

  if (!routine.isComplete) {
    return {
      message:
        "برای ساخت روتین کامل، حداقل یک شامپو و نرم‌کننده سازگار لازم است.",
    };
  }

  await saveHairRoutineSelection({
    assessmentId: assessment.id,
    careProfileId: assessment.careProfile?.id ?? null,
    title: assessment.careProfile
      ? `روتین پیشنهادی ${assessment.careProfile.name}`
      : "روتین پیشنهادی مو",
    routine,
    selectedProductIds: parsed.data.selectedProductIds,
  });

  revalidatePath(`/hair-recommendations/${assessment.id}`);

  return {
    success: true,
    message: "انتخاب‌های روتین و مجموع هزینه ذخیره شد.",
  };
}
