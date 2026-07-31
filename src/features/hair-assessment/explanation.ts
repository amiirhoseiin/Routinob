import type {
  AssessmentAnswers,
  RecommendationProduct,
  ScoreFactor,
} from "./types";
import { getPrimaryRecommendationConcern } from "./rule-engine";

const concernLabels: Record<AssessmentAnswers["primaryConcern"], string> = {
  FRIZZ: "کنترل وز مو",
  DRYNESS: "کاهش خشکی مو",
  DANDRUFF: "کنترل شوره",
  HAIR_LOSS: "مراقبت حمایتی از ریزش مو",
  DAMAGE: "ترمیم موهای آسیب‌دیده",
};

const scalpLabels: Record<AssessmentAnswers["scalpType"], string> = {
  DRY: "پوست سر خشک",
  NORMAL: "پوست سر معمولی",
  OILY: "پوست سر چرب",
};

const hairLabels: Record<AssessmentAnswers["hairType"], string> = {
  STRAIGHT: "موی صاف",
  WAVY: "موی موج‌دار",
  CURLY: "موی فر",
};

export function generateRecommendationExplanation(
  product: RecommendationProduct,
  assessment: AssessmentAnswers,
  factors: ScoreFactor[],
): string {
  const reasons: string[] = [];

  if (factors.includes("PRIMARY_CONCERN")) {
    reasons.push(
      `کمک به ${concernLabels[getPrimaryRecommendationConcern(assessment)]}`,
    );
  }
  if (factors.includes("SECONDARY_CONCERN")) {
    reasons.push("پوشش یکی از دغدغه‌های تکمیلی ثبت‌شده");
  }
  if (factors.includes("DAMAGE_EXPOSURE")) {
    reasons.push("تناسب با مواجهه دکلره، حرارت یا آسیب محیطی");
  }
  if (factors.includes("SCALP_TYPE")) {
    reasons.push(`سازگاری با ${scalpLabels[assessment.scalpType]}`);
  }
  if (factors.includes("HAIR_TYPE")) {
    reasons.push(`مناسب بودن برای ${hairLabels[assessment.hairType]}`);
  }
  if (factors.includes("COLOR_SAFE") && product.isColorSafe) {
    reasons.push("ایمن بودن برای موهای رنگ‌شده");
  }
  if (factors.includes("FRAGRANCE") && !product.hasStrongFragrance) {
    reasons.push("نداشتن رایحه قوی");
  }
  if (factors.includes("WITHIN_BUDGET")) {
    reasons.push("قرار گرفتن با حاشیه مناسب در محدوده بودجه");
  }

  return `این محصول به دلیل ${reasons.join("، ")} پیشنهاد شده است.`;
}
