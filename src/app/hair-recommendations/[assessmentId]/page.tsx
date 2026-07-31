import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import { getCurrentUser } from "@/features/auth/session";
import { getHairAssessment } from "@/features/hair-assessment/persistence";
import { getActiveRecommendationProducts } from "@/features/hair-assessment/product-repository";
import { rankProducts } from "@/features/hair-assessment/recommendations";
import { buildHairRoutine } from "@/features/hair-assessment/routine-builder";
import { getSavedHairRoutine } from "@/features/hair-assessment/routine-repository";
import type {
  AssessmentAnswers,
  HairLossPattern,
  HairSafetySignal,
  HairType,
  HeatStylingFrequency,
  PrimaryConcern,
  RecommendationWarning,
  ScalpSymptom,
  ScalpType,
  ScoreFactor,
  SpecialConsideration,
} from "@/features/hair-assessment/types";
import {
  RoutineSelector,
  type RoutineSelectorItem,
} from "./routine-selector";

export const metadata: Metadata = {
  title: "پیشنهادهای شخصی شما",
  description: "محصولات پیشنهادی مراقبت از مو بر اساس ارزیابی شخصی شما",
};

const hairLabels: Record<HairType, string> = {
  STRAIGHT: "موی صاف",
  WAVY: "موی موج‌دار",
  CURLY: "موی فر",
};

const scalpLabels: Record<ScalpType, string> = {
  DRY: "پوست سر خشک",
  NORMAL: "پوست سر معمولی",
  OILY: "پوست سر چرب",
};

const concernLabels: Record<PrimaryConcern, string> = {
  FRIZZ: "کنترل وز",
  DRYNESS: "رفع خشکی",
  DANDRUFF: "کنترل شوره",
  HAIR_LOSS: "مراقبت از ریزش",
  DAMAGE: "ترمیم آسیب",
};

const heatStylingLabels: Record<HeatStylingFrequency, string> = {
  RARELY_OR_NEVER: "به‌ندرت یا هرگز",
  ONE_TO_TWO_WEEKLY: "هفته‌ای ۱ تا ۲ بار",
  THREE_PLUS_WEEKLY: "هفته‌ای ۳ بار یا بیشتر",
};

const scalpSymptomLabels: Record<ScalpSymptom, string> = {
  ITCHING: "خارش",
  FLAKING: "پوسته‌ریزی",
  REDNESS_OR_BURNING: "قرمزی یا سوزش",
  TENDERNESS_OR_PAIN: "حساسیت یا درد",
  OPEN_SORE_OR_BLEEDING: "زخم باز یا خون‌ریزی",
  PUS_OR_INFECTION: "ترشح یا نشانه عفونت",
};

const hairLossPatternLabels: Record<HairLossPattern, string> = {
  GRADUAL_DIFFUSE: "تدریجی و منتشر",
  SUDDEN_DIFFUSE: "ناگهانی و منتشر",
  PATCHY: "تکه‌ای یا ناحیه‌ای",
  BREAKAGE: "شکنندگی ساقه",
  POSTPARTUM: "پس از زایمان",
  UNSURE: "نامشخص",
};

const specialConsiderationLabels: Record<SpecialConsideration, string> = {
  KNOWN_INGREDIENT_REACTION: "سابقه واکنش به ترکیبات",
  DIAGNOSED_SCALP_CONDITION: "مشکل تشخیص‌داده‌شده پوست سر",
  PREGNANT_OR_BREASTFEEDING: "بارداری یا شیردهی",
  UNDER_12: "سن کمتر از ۱۲ سال",
  RECENT_SCALP_PROCEDURE: "اقدام اخیر روی پوست سر",
  CHEMICAL_STRAIGHTENING_OR_PERM: "صافی شیمیایی یا فر دائم",
  EXTENSIONS_OR_PROTECTIVE_STYLE: "اکستنشن یا مدل محافظ",
  FREQUENT_SWIMMING: "شنای مکرر",
};

const safetySignalLabels: Record<HairSafetySignal, string> = {
  SUDDEN_OR_SEVERE_HAIR_LOSS: "ریزش ناگهانی یا شدید",
  PATCHY_HAIR_LOSS: "ریزش تکه‌ای",
  OPEN_SORE_OR_BLEEDING: "زخم باز یا خون‌ریزی",
  PUS_OR_INFECTION: "ترشح یا نشانه عفونت",
  INTENSE_PAIN_OR_BURNING: "درد یا سوزش شدید",
  RAPIDLY_WORSENING: "بدترشدن سریع علائم",
  SERIOUS_PRODUCT_REACTION: "واکنش شدید به محصول",
  DIAGNOSED_SCALP_CONDITION: "مشکل تشخیص‌داده‌شده پوست سر",
  RECENT_SCALP_PROCEDURE: "اقدام اخیر روی پوست سر",
  OTHER_WARNING_SIGN: "نشانه هشداردهنده دیگر",
};

const factorLabels: Record<ScoreFactor, string> = {
  PRIMARY_CONCERN: "هماهنگ با دغدغه اصلی",
  SECONDARY_CONCERN: "پوشش دغدغه‌های تکمیلی",
  DAMAGE_EXPOSURE: "هماهنگ با سابقه آسیب مو",
  SCALP_TYPE: "سازگار با پوست سر",
  HAIR_TYPE: "مناسب نوع مو",
  COLOR_SAFE: "ایمن برای موی رنگ‌شده",
  FRAGRANCE: "بدون رایحه قوی",
  WITHIN_BUDGET: "کاملاً در محدوده بودجه",
};

const recommendationWarningLabels: Record<RecommendationWarning, string> = {
  INGREDIENT_REVIEW_REQUIRED:
    "سازگاری ترکیبات با شرایط ثبت‌شده پیش از خرید بررسی شود.",
  COLOR_SAFETY_UNVERIFIED:
    "ادعای سازگاری این محصول با موی رنگ‌شده در کاتالوگ تأیید نشده است.",
  FRAGRANCE_UNVERIFIED:
    "شدت رایحه این محصول در کاتالوگ تأیید نشده است.",
};

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function HairRecommendationsPage({
  params,
}: {
  params: Promise<{ assessmentId: string }>;
}) {
  const { assessmentId } = await params;
  const [assessment, currentUser] = await Promise.all([
    getHairAssessment(assessmentId),
    getCurrentUser(),
  ]);

  if (
    !assessment ||
    (assessment.careProfile &&
      assessment.careProfile.userId !== currentUser?.id)
  ) {
    notFound();
  }

  const recipientName = assessment.careProfile?.name;
  const assessmentHref = assessment.careProfile
    ? `/hair-assessment?profile=${assessment.careProfile.id}`
    : "/hair-assessment";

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

  const recommendationGate = answers.requiresProfessionalReview
    ? "PROFESSIONAL_REVIEW"
    : null;
  const [products, savedRoutine] = recommendationGate
    ? [[], null]
    : await Promise.all([
        getActiveRecommendationProducts(),
        getSavedHairRoutine(assessment.id),
      ]);
  const candidateProducts = products.map((product) => ({
    ...product,
    price: Number(product.price),
  }));
  const recommendations = recommendationGate
    ? []
    : rankProducts(candidateProducts, answers).slice(0, 5);
  const generatedRoutine = recommendationGate
    ? null
    : buildHairRoutine(candidateProducts, answers);
  const routineItems: RoutineSelectorItem[] = savedRoutine
    ? savedRoutine.items.map((item) => ({
        step: item.step,
        position: item.position,
        title: item.title,
        role: item.role,
        frequency: item.frequency,
        isRequired: item.isRequired,
        isSelected: item.isSelected,
        explanation: item.explanation,
        warnings: item.recommendationWarnings.filter(isRecommendationWarning),
        usageInstructions: item.usageInstructions,
        product: {
          id: item.product.id,
          slug: item.product.slug,
          name: item.product.name,
          price: Number(item.priceSnapshot),
          purchaseUrl: item.product.purchaseUrl,
          brand: { name: item.product.brand.name },
          category: {
            name: item.product.category.name,
            slug: item.product.category.slug,
          },
          image: item.product.images[0] ?? null,
        },
      }))
    : (generatedRoutine?.items.map((item) => ({
        step: item.step,
        position: item.position,
        title: item.title,
        role: item.role,
        frequency: item.frequency,
        isRequired: item.isRequired,
        isSelected: true,
        explanation: item.explanation,
        warnings: item.warnings,
        usageInstructions: item.product.usageInstructions,
        product: {
          id: item.product.id,
          slug: item.product.slug,
          name: item.product.name,
          price: item.product.price,
          purchaseUrl: item.product.purchaseUrl,
          brand: { name: item.product.brand.name },
          category: {
            name: item.product.category.name,
            slug: item.product.category.slug,
          },
          image: item.product.images[0] ?? null,
        },
      })) ?? []);
  const routineTotalPrice = savedRoutine
    ? Number(savedRoutine.totalPriceSnapshot)
    : (generatedRoutine?.totalPrice ?? 0);
  const routineRequiredItemsPrice = savedRoutine
    ? savedRoutine.items
        .filter((item) => item.isRequired)
        .reduce((total, item) => total + Number(item.priceSnapshot), 0)
    : (generatedRoutine?.requiredItemsPrice ?? 0);
  const [topRecommendation, ...otherRecommendations] = recommendations;
  const hasAdditionalSummary =
    (answers.secondaryConcerns?.length ?? 0) > 0 ||
    answers.isBleached !== null ||
    answers.heatStylingFrequency !== null ||
    (answers.scalpSymptoms?.length ?? 0) > 0 ||
    answers.hairLossPattern !== null ||
    (answers.specialConsiderations?.length ?? 0) > 0 ||
    (answers.safetySignals?.length ?? 0) > 0 ||
    Boolean(
      answers.requiresProfessionalReview || answers.requiresIngredientReview,
    );
  const hasCompleteRoutine = Boolean(
    routineItems.length > 0 &&
      (savedRoutine || generatedRoutine?.isComplete),
  );
  const resultsTargetId = recommendationGate
    ? "recommendation-safety-gate"
    : hasCompleteRoutine
      ? "recommended-routine"
      : topRecommendation
        ? "top-match"
        : "recommendation-empty";
  const resultsActionLabel = recommendationGate
    ? "ببینم قدم بعدی چیه"
    : hasCompleteRoutine
      ? "روتینم را ببینم"
      : topRecommendation
        ? "محصول‌ها را ببینم"
        : "نتیجه را ببینم";

  return (
    <main id="main-content">
      <section className="overflow-hidden border-b border-[var(--border)] bg-[linear-gradient(145deg,#fffaf5,var(--brand-50)_55%,var(--blush-100))]">
        <div className="store-container px-4 pb-6 pt-5 sm:px-6 lg:px-8 lg:pb-8 lg:pt-7">
          <nav aria-label="مسیر صفحه">
            <ol className="flex items-center gap-2 text-[0.68rem] font-medium text-[var(--muted)]">
              <li>
                <Link href="/" className="hover:text-[var(--brand-700)]">
                  خانه
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/hair-assessment"
                  className="hover:text-[var(--brand-700)]"
                >
                  ارزیابی مو
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-bold text-[var(--ink)]">
                {recipientName ? `پیشنهادهای ${recipientName}` : "پیشنهادهای من"}
              </li>
            </ol>
          </nav>

          <div className="relative mt-5 overflow-hidden rounded-[2rem] border border-white/80 bg-[#f6eee7] text-[var(--ink)] shadow-[0_28px_80px_rgba(79,56,51,0.14)] sm:rounded-[2.5rem]">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-24 size-72 rounded-full bg-[var(--blush-300)]/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-0 right-1/3 size-52 rounded-full bg-[var(--brand-300)]/20 blur-3xl"
            />

            <div className="relative grid lg:min-h-[25rem] lg:grid-cols-[1.04fr_0.96fr]">
              <div className="flex flex-col justify-center px-6 py-9 sm:px-9 lg:px-12 lg:py-11">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/85 bg-white/58 px-3 py-1.5 text-[0.68rem] font-black text-[var(--brand-800)] shadow-sm backdrop-blur">
                    {recommendationGate ? (
                      <ShieldCheckIcon className="size-4 text-amber-700" />
                    ) : (
                      <SparklesIcon className="size-4 text-[var(--brand-700)]" />
                    )}
                    {recommendationGate
                      ? "اول از همه، مراقبت مطمئن"
                      : answers.requiresIngredientReview
                        ? "روتین شما آماده‌ست؛ فقط یک بررسی کوچک"
                        : "بر اساس نیازهای موی شما"}
                  </div>
                  {recipientName && (
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--brand-100)] bg-[var(--brand-50)]/80 px-3 py-1.5 text-[0.68rem] font-bold text-[var(--brand-800)] shadow-sm backdrop-blur">
                      <span>انتخاب‌شده برای</span>
                      <bdi dir="auto" className="inline-block whitespace-nowrap font-black">
                        {recipientName}
                      </bdi>
                    </div>
                  )}
                </div>

                <h1 className="text-balance mt-5 max-w-2xl text-3xl font-extrabold leading-[1.55] tracking-[-0.02em] text-[var(--brand-950)] sm:text-4xl lg:text-[2.75rem]">
                  {recommendationGate
                    ? "قبل از انتخاب محصول، یک قدم کوچیک مونده"
                    : "یک روتین تازه، از همین‌جا شروع می‌شه"}
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-8 text-[var(--muted)] sm:text-base">
                  {recommendationGate
                    ? "بعضی از پاسخ‌ها بهتره اول با یک متخصص مرور بشن. پایین‌تر خیلی روشن گفته‌ایم چرا و قدم بعدی چیه."
                    : answers.requiresIngredientReview
                      ? "از شست‌وشو تا مراقبت نهایی، هر محصول سر جای خودش چیده شده. انتخاب‌ها رو ببین و هر کدوم رو خواستی عوض کن؛ فقط پیش از اینکه کل روتین رو یک‌جا به سبد خریدت اضافه کنی، ترکیبات رو هم مرور کن."
                      : "از شست‌وشو تا مراقبت نهایی، هر محصول سر جای خودش چیده شده. انتخاب‌ها رو ببین، هر کدوم رو خواستی عوض کن و وقتی راضی بودی، کل روتین رو یک‌جا به سبد خریدت اضافه کن."}
                </p>

                {!recommendationGate && (
                  <dl className="mt-6 flex flex-wrap gap-2.5">
                    {hasCompleteRoutine && (
                      <div className="min-w-32 rounded-2xl border border-white/90 bg-white/55 px-4 py-3 shadow-sm backdrop-blur">
                        <dt className="text-[0.62rem] text-[var(--muted)]">
                          روتین شما
                        </dt>
                        <dd className="mt-0.5 text-lg font-black text-[var(--brand-950)]">
                          {numberFormatter.format(routineItems.length)} مرحله
                        </dd>
                      </div>
                    )}
                    <div className="min-w-32 rounded-2xl border border-white/90 bg-white/55 px-4 py-3 shadow-sm backdrop-blur">
                      <dt className="text-[0.62rem] text-[var(--muted)]">
                        انتخاب‌های مناسب
                      </dt>
                      <dd className="mt-0.5 text-lg font-black text-[var(--brand-950)]">
                        {numberFormatter.format(recommendations.length)} محصول
                      </dd>
                    </div>
                  </dl>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={`#${resultsTargetId}`}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-950)]"
                  >
                    {resultsActionLabel}
                    <ChevronDownIcon className="size-4" />
                  </a>
                  <Link
                    href={assessmentHref}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--brand-200)] bg-white/35 px-5 text-xs font-black text-[var(--brand-800)] transition hover:bg-white"
                  >
                    پاسخ‌هایم را ویرایش کنم
                    <ArrowLeftIcon className="size-3.5" />
                  </Link>
                </div>
                <p className="mt-3 text-[0.62rem] text-[var(--muted)]">
                  با این دکمه، مستقیم به مراحل و محصول‌ها می‌رسید.
                </p>
              </div>

              <div className="relative min-h-[18rem] overflow-hidden sm:min-h-[22rem] lg:min-h-full">
                <Image
                  fill
                  priority
                  src="/images/experience/hair-routine-editorial-v3.webp"
                  alt="چیدمان ادیتوریال محصولات مراقبت مو برای یک روتین چندمرحله‌ای"
                  sizes="(max-width: 1023px) 100vw, (max-width: 1312px) 44vw, 570px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(10,48,46,0.38))] lg:bg-[linear-gradient(90deg,rgba(246,238,231,0.4),transparent_22%,transparent_72%,rgba(10,48,46,0.08))]" />

                {!recommendationGate && routineItems.length > 0 && (
                  <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/70 bg-white/78 p-4 text-[var(--ink)] shadow-[0_16px_40px_rgba(10,48,46,0.18)] backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-auto sm:max-w-[23rem]">
                    <p className="flex items-center gap-2 text-[0.65rem] font-black text-[var(--brand-700)]">
                      <SparklesIcon className="size-4" />
                      روتین شما در یک نگاه
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5 text-[0.62rem] font-bold text-[var(--brand-800)]">
                      {routineItems.slice(0, 3).map((item, index) => (
                        <li
                          key={item.step}
                          className="rounded-full border border-[var(--brand-100)] bg-[var(--brand-50)]/80 px-2.5 py-1"
                        >
                          {numberFormatter.format(index + 1)} · {item.title}
                        </li>
                      ))}
                      {routineItems.length > 3 && (
                        <li className="rounded-full border border-[var(--brand-100)] bg-[var(--brand-50)]/80 px-2.5 py-1">
                          +{numberFormatter.format(routineItems.length - 3)} مرحله
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          <a
            href={`#${resultsTargetId}`}
            className="mx-auto mt-4 flex w-fit items-center gap-2 text-[0.68rem] font-black text-[var(--brand-700)] transition hover:text-[var(--brand-950)]"
          >
            <span>بریم سراغ روتین شما</span>
            <span className="grid size-7 place-items-center rounded-full border border-[var(--brand-200)] bg-white shadow-sm motion-safe:animate-bounce">
              <ChevronDownIcon className="size-3.5" />
            </span>
          </a>
        </div>
      </section>

      <div className="store-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <details
          aria-labelledby="assessment-summary"
          className="group rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[0_12px_35px_rgba(55,37,43,0.05)]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 marker:content-none sm:p-6 [&::-webkit-details-marker]:hidden">
            <div>
              <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                {recipientName
                  ? `پروفایل مراقبت ${recipientName}`
                  : "پروفایل مراقبت شما"}
              </p>
              <h2
                id="assessment-summary"
                className="mt-1 text-lg font-black text-[var(--ink)]"
              >
                مبنای انتخاب این روتین
              </h2>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 text-[0.65rem] font-black text-[var(--brand-700)]">
              مشاهده پاسخ‌ها
              <ChevronDownIcon className="size-4 transition group-open:rotate-180" />
            </span>
          </summary>
          <div className="border-t border-[var(--border-soft)] px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            <p className="text-[0.65rem] leading-5 text-[var(--muted)]">
              محصولات بر اساس این اطلاعات فیلتر و رتبه‌بندی شده‌اند.
            </p>
          <dl className="mt-4 flex flex-wrap gap-2">
            <SummaryChip label="نوع مو" value={hairLabels[answers.hairType]} />
            <SummaryChip
              label="پوست سر"
              value={scalpLabels[answers.scalpType]}
            />
            <SummaryChip
              label="اولویت"
              value={concernLabels[answers.primaryConcern]}
            />
            <SummaryChip
              label="رنگ‌شده"
              value={answers.isColorTreated ? "بله" : "خیر"}
            />
            <SummaryChip
              label="رایحه"
              value={
                answers.fragrancePreference === "AVOID_STRONG_FRAGRANCE"
                  ? "بدون رایحه قوی"
                  : "بدون ترجیح"
              }
            />
            <SummaryChip
              label="بودجه"
              value={`${numberFormatter.format(answers.budgetMaximum)} تومان`}
            />
          </dl>
          {hasAdditionalSummary && (
            <div className="mt-5 border-t border-[var(--border)] pt-5">
              <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                جزئیات تکمیلی ارزیابی
              </p>
              <dl className="mt-3 flex flex-wrap gap-2">
                {(answers.secondaryConcerns?.length ?? 0) > 0 && (
                  <SummaryChip
                    label="دغدغه‌های دیگر"
                    value={answers
                      .secondaryConcerns!.map(
                        (concern) => concernLabels[concern],
                      )
                      .join("، ")}
                  />
                )}
                {answers.isBleached !== null && (
                  <SummaryChip
                    label="دکلره"
                    value={answers.isBleached ? "بله" : "خیر"}
                  />
                )}
                {answers.heatStylingFrequency && (
                  <SummaryChip
                    label="حالت‌دهی حرارتی"
                    value={heatStylingLabels[answers.heatStylingFrequency]}
                  />
                )}
                {(answers.scalpSymptoms?.length ?? 0) > 0 && (
                  <SummaryChip
                    label="علائم پوست سر"
                    value={answers
                      .scalpSymptoms!.map(
                        (symptom) => scalpSymptomLabels[symptom],
                      )
                      .join("، ")}
                  />
                )}
                {answers.hairLossPattern && (
                  <SummaryChip
                    label="الگوی ریزش یا شکستگی"
                    value={hairLossPatternLabels[answers.hairLossPattern]}
                  />
                )}
                {(answers.specialConsiderations?.length ?? 0) > 0 && (
                  <SummaryChip
                    label="ملاحظات ویژه"
                    value={answers
                      .specialConsiderations!.map(
                        (consideration) =>
                          specialConsiderationLabels[consideration],
                      )
                      .join("، ")}
                  />
                )}
                {(answers.safetySignals?.length ?? 0) > 0 && (
                  <SummaryChip
                    label="نشانه‌های نیازمند بررسی"
                    value={answers
                      .safetySignals!.map(
                        (signal) => safetySignalLabels[signal],
                      )
                      .join("، ")}
                  />
                )}
                {answers.requiresIngredientReview && (
                  <SummaryChip label="بررسی ترکیبات" value="لازم است" />
                )}
                {answers.requiresProfessionalReview && (
                  <SummaryChip label="بررسی تخصصی" value="لازم است" />
                )}
              </dl>
            </div>
          )}
          </div>
        </details>

        {!recommendationGate && answers.requiresIngredientReview && (
          <IngredientReviewNotice assessmentHref={assessmentHref} />
        )}

        {recommendationGate ? (
          <RecommendationSafetyGate
            reason={answers.professionalReviewReason}
            alsoRequiresIngredientReview={Boolean(
              answers.requiresProfessionalReview &&
                answers.requiresIngredientReview,
            )}
            assessmentHref={assessmentHref}
          />
        ) : topRecommendation ? (
          <>
            {hasCompleteRoutine && (
                <RoutineSelector
                  assessmentId={assessment.id}
                  items={routineItems}
                  totalPrice={routineTotalPrice}
                  requiredItemsPrice={routineRequiredItemsPrice}
                  isSaved={Boolean(savedRoutine)}
                />
              )}

            <section
              aria-labelledby="top-match"
              className="mt-12 scroll-mt-24"
            >
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-black text-[var(--brand-700)]">
                    انتخاب اول روتینوب
                  </p>
                  <h2
                    id="top-match"
                    className="mt-2 text-2xl font-extrabold text-[var(--ink)] sm:text-3xl"
                  >
                    نزدیک‌ترین تطابق با نیازهای شما
                  </h2>
                </div>
                <span className="hidden text-xs text-[var(--muted)] sm:block">
                  {numberFormatter.format(recommendations.length)} محصول واجد
                  شرایط
                </span>
              </div>

              <article className="mt-6 overflow-hidden rounded-[2rem] border border-[var(--brand-200)] bg-white shadow-[0_24px_65px_rgba(85,44,60,0.1)]">
                <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
                  <div className="relative">
                    <ProductVisual
                      categorySlug={topRecommendation.product.category.slug}
                      categoryName={topRecommendation.product.category.name}
                      image={topRecommendation.product.images[0]}
                      priority
                    />
                    <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-700)] px-3 py-1.5 text-[0.65rem] font-black text-white shadow-lg">
                      <SparklesIcon className="size-3.5" />
                      بهترین تطابق
                    </span>
                  </div>

                  <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p className="text-xs font-black text-[var(--brand-700)]">
                          {topRecommendation.product.brand.name} ·{" "}
                          {topRecommendation.product.category.name}
                        </p>
                        <h3 className="mt-2 text-2xl font-extrabold leading-[1.65] text-[var(--ink)] sm:text-3xl">
                          {topRecommendation.product.name}
                        </h3>
                      </div>
                      <ScoreBadge score={topRecommendation.score} />
                    </div>

                    {topRecommendation.product.shortDescription && (
                      <p className="mt-4 text-sm leading-8 text-[var(--muted)]">
                        {topRecommendation.product.shortDescription}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-2">
                      {topRecommendation.factors.map((factor) => (
                        <FactorBadge key={factor} factor={factor} />
                      ))}
                    </div>

                    <div className="mt-7 rounded-2xl bg-[var(--sage-100)] p-5">
                      <div className="flex items-center gap-2 text-xs font-black text-[var(--sage-700)]">
                        <ShieldCheckIcon className="size-5" />
                        چرا این محصول پیشنهاد شده؟
                      </div>
                      <p className="mt-3 text-xs leading-7 text-[var(--ink)] sm:text-sm">
                        {topRecommendation.explanation}
                      </p>
                    </div>

                    <RecommendationWarnings
                      warnings={topRecommendation.warnings}
                    />

                    <div className="mt-auto flex items-end justify-between gap-4 pt-7">
                      <div>
                        <p className="text-[0.65rem] text-[var(--muted)]">
                          قیمت محصول
                        </p>
                        <p className="mt-1 text-xl font-black text-[var(--ink)]">
                          <bdi className="persian-numeral">
                            {numberFormatter.format(
                              topRecommendation.product.price,
                            )}
                          </bdi>{" "}
                          <span className="text-xs font-medium">تومان</span>
                        </p>
                      </div>
                      <p className="max-w-48 text-left text-[0.62rem] leading-5 text-[var(--muted)]">
                        خرید آنلاین در این نسخه فعال نیست.
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </section>

            {otherRecommendations.length > 0 && (
              <section aria-labelledby="other-matches" className="mt-16">
                <div>
                  <p className="text-xs font-black text-[var(--brand-700)]">
                    انتخاب‌های بعدی
                  </p>
                  <h2
                    id="other-matches"
                    className="mt-2 text-2xl font-extrabold text-[var(--ink)]"
                  >
                    محصولات سازگار دیگر
                  </h2>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {otherRecommendations.map((recommendation, index) => (
                    <article
                      key={recommendation.product.id}
                      className="overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white shadow-[0_12px_36px_rgba(55,37,43,0.06)]"
                    >
                      <div className="grid sm:grid-cols-[0.62fr_1.38fr]">
                        <div className="relative">
                          <ProductVisual
                            categorySlug={recommendation.product.category.slug}
                            categoryName={recommendation.product.category.name}
                            image={recommendation.product.images[0]}
                          />
                          <span className="absolute right-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[0.6rem] font-black text-[var(--ink)] backdrop-blur">
                            انتخاب {numberFormatter.format(index + 2)}
                          </span>
                        </div>
                        <div className="flex flex-col p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                                {recommendation.product.brand.name}
                              </p>
                              <h3 className="mt-1 text-base font-black leading-7 text-[var(--ink)]">
                                {recommendation.product.name}
                              </h3>
                            </div>
                            <ScoreBadge score={recommendation.score} compact />
                          </div>

                          <p className="mt-4 line-clamp-3 text-[0.68rem] leading-6 text-[var(--muted)]">
                            {recommendation.explanation}
                          </p>
                          <RecommendationWarnings
                            warnings={recommendation.warnings}
                            compact
                          />
                          <div className="mt-auto pt-5 text-sm font-black text-[var(--ink)]">
                            <bdi className="persian-numeral">
                              {numberFormatter.format(
                                recommendation.product.price,
                              )}
                            </bdi>{" "}
                            <span className="text-[0.65rem] font-medium">
                              تومان
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <section
            id="recommendation-empty"
            className="mt-12 scroll-mt-24 rounded-[2rem] border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] px-6 py-14 text-center"
          >
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-white text-[var(--brand-700)] shadow-sm">
              <SparklesIcon className="size-6" />
            </div>
            <h2 className="mt-5 text-2xl font-black text-[var(--ink)]">
              هنوز تطابق مناسبی پیدا نکردیم
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-8 text-[var(--muted)]">
              در حال حاضر محصولی که هم‌زمان با نوع مو، پوست سر، بودجه و
              محدودیت‌های شما سازگار باشد در کاتالوگ فعال نیست.
            </p>
            <Link
              href={assessmentHref}
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white"
            >
              ویرایش پاسخ‌ها
              <ArrowLeftIcon className="size-4" />
            </Link>
          </section>
        )}

        <section className="mt-16 rounded-[1.75rem] bg-[var(--brand-950)] px-6 py-9 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:px-9">
          <div>
            <p className="text-xs font-black text-[var(--blush-300)]">
              انتخاب‌ها تغییر کرده؟
            </p>
            <h2 className="mt-2 text-xl font-black">
              هر زمان بخواهید می‌توانید ارزیابی تازه‌ای انجام دهید.
            </h2>
          </div>
          <Link
            href={assessmentHref}
            className="mt-5 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-xs font-black text-[var(--brand-950)] sm:mt-0"
          >
            ارزیابی دوباره
            <ArrowLeftIcon className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  );
}

function SummaryChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className="font-black text-[var(--ink)]">{value}</dd>
    </div>
  );
}

function ScoreBadge({
  score,
  compact = false,
}: {
  score: number;
  compact?: boolean;
}) {
  return (
    <div
      aria-label={`امتیاز تناسب ${score}`}
      className={`shrink-0 rounded-2xl bg-[var(--brand-50)] text-center text-[var(--brand-800)] ${
        compact ? "min-w-14 px-2 py-2" : "min-w-20 px-3 py-3"
      }`}
    >
      <div className={compact ? "text-lg font-black" : "text-2xl font-black"}>
        {numberFormatter.format(score)}
      </div>
      <div className="text-[0.55rem] font-bold">امتیاز تناسب</div>
    </div>
  );
}

function FactorBadge({ factor }: { factor: ScoreFactor }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-2.5 py-1.5 text-[0.62rem] font-bold text-[var(--muted)]">
      <CheckIcon className="size-3 text-[var(--sage-700)]" />
      {factorLabels[factor]}
    </span>
  );
}

function RecommendationSafetyGate({
  reason,
  alsoRequiresIngredientReview,
  assessmentHref,
}: {
  reason?: string | null;
  alsoRequiresIngredientReview: boolean;
  assessmentHref: string;
}) {
  return (
    <section
      aria-labelledby="recommendation-safety-gate"
      className="mt-8 scroll-mt-24 rounded-[2rem] border border-amber-200 bg-amber-50 px-6 py-10 sm:px-9"
    >
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
        <div className="grid size-14 place-items-center rounded-full bg-white text-amber-800 shadow-sm">
          <ShieldCheckIcon className="size-7" />
        </div>
        <div>
          <p className="text-xs font-black text-amber-800">
            توقف ایمن پیشنهاد محصول
          </p>
          <h2
            id="recommendation-safety-gate"
            className="mt-2 text-2xl font-black leading-10 text-[var(--ink)]"
          >
            ابتدا با پزشک یا متخصص پوست و مو مشورت کنید
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-8 text-amber-950">
            در پاسخ‌ها نشانه یا اطلاعاتی ثبت شده که ارزیابی کوتاه برای آن کافی
            نیست. روتینوب تشخیص پزشکی نمی‌دهد و برای جلوگیری از پیشنهاد
            نامناسب، فعلاً محصولی را رتبه‌بندی نکرده است.
          </p>
          {reason && (
            <p className="mt-4 max-w-3xl rounded-2xl border border-amber-200 bg-white/75 px-4 py-3 text-xs leading-7 text-[var(--ink)]">
              <span className="font-black">دلیل ثبت‌شده: </span>
              {reason}
            </p>
          )}
          {alsoRequiresIngredientReview && (
            <p className="mt-3 max-w-3xl text-xs leading-7 text-amber-900">
              علاوه بر بررسی تخصصی، سازگاری ترکیبات محصولات نیز باید جداگانه
              تأیید شود.
            </p>
          )}
          <Link
            href={assessmentHref}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-amber-900 px-6 text-sm font-black text-white transition hover:bg-amber-950"
          >
            بازبینی پاسخ‌ها
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function IngredientReviewNotice({
  assessmentHref,
}: {
  assessmentHref: string;
}) {
  return (
    <section
      aria-labelledby="ingredient-review-notice"
      className="mt-8 rounded-[1.75rem] border border-amber-200 bg-amber-50 px-5 py-6 sm:px-7"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-amber-800 shadow-sm">
          <ShieldCheckIcon className="size-5" />
        </span>
        <div>
          <p className="text-xs font-black text-amber-800">
            پیشنهادها نمایش داده می‌شوند
          </p>
          <h2
            id="ingredient-review-notice"
            className="mt-1 text-lg font-black leading-8 text-[var(--ink)]"
          >
            پیش از خرید، ترکیبات هر گزینه را بررسی کنید
          </h2>
          <p className="mt-2 max-w-3xl text-xs leading-7 text-amber-950">
            این فهرست بر اساس نوع مو، پوست سر، دغدغه‌ها و بودجه رتبه‌بندی شده
            است؛ نمایش یک محصول به معنی تأیید پزشکی یا تأیید ایمنی همه ترکیبات
            آن برای شرایط شما نیست.
          </p>
          <Link
            href={assessmentHref}
            className="mt-3 inline-flex text-xs font-black text-amber-900 underline decoration-amber-300 underline-offset-4"
          >
            اصلاح ملاحظه ثبت‌شده
          </Link>
        </div>
      </div>
    </section>
  );
}

function RecommendationWarnings({
  warnings,
  compact = false,
}: {
  warnings: RecommendationWarning[];
  compact?: boolean;
}) {
  if (warnings.length === 0) return null;

  return (
    <ul
      className={`${compact ? "mt-3 text-[0.6rem] leading-5" : "mt-4 text-xs leading-6"} space-y-1 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-amber-950`}
    >
      {warnings.map((warning) => (
        <li key={warning}>• {recommendationWarningLabels[warning]}</li>
      ))}
    </ul>
  );
}

function isRecommendationWarning(
  warning: string,
): warning is RecommendationWarning {
  return warning in recommendationWarningLabels;
}
