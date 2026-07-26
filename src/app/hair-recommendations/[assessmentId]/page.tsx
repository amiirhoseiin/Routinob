import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import { getCurrentUser } from "@/features/auth/session";
import { getHairAssessment } from "@/features/hair-assessment/persistence";
import { getActiveRecommendationProducts } from "@/features/hair-assessment/product-repository";
import { rankProducts } from "@/features/hair-assessment/recommendations";
import type {
  AssessmentAnswers,
  HairType,
  PrimaryConcern,
  ScalpType,
  ScoreFactor,
} from "@/features/hair-assessment/types";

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

const factorLabels: Record<ScoreFactor, string> = {
  PRIMARY_CONCERN: "هماهنگ با دغدغه اصلی",
  SCALP_TYPE: "سازگار با پوست سر",
  HAIR_TYPE: "مناسب نوع مو",
  COLOR_SAFE: "ایمن برای موی رنگ‌شده",
  FRAGRANCE: "بدون رایحه قوی",
  WITHIN_BUDGET: "کاملاً در محدوده بودجه",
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
  };

  const products = await getActiveRecommendationProducts();
  const recommendations = rankProducts(
    products.map((product) => ({
      ...product,
      price: Number(product.price),
    })),
    answers,
  ).slice(0, 5);
  const [topRecommendation, ...otherRecommendations] = recommendations;

  return (
    <main id="main-content">
      <section className="border-b border-[var(--border)] bg-[linear-gradient(135deg,var(--brand-50),#fff_62%,var(--sage-100))]">
        <div className="store-container px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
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

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-black text-[var(--sage-700)] shadow-sm">
                <CheckIcon className="size-4" />
                ارزیابی با موفقیت کامل شد
              </div>
              <h1 className="text-balance mt-5 text-3xl font-extrabold leading-[1.55] text-[var(--ink)] sm:text-5xl">
                {recipientName
                  ? `پیشنهادهای مناسب ${recipientName} آماده است`
                  : "پیشنهادهای شخصی شما آماده است"}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-[var(--muted)] sm:text-base">
                این محصولات از فیلترهای بودجه و سازگاری شما عبور کرده‌اند و بر
                اساس میزان تناسب مرتب شده‌اند.
              </p>
            </div>
            <Link
              href={assessmentHref}
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-white px-5 text-xs font-black text-[var(--ink)] transition hover:border-[var(--brand-300)]"
            >
                به‌روزرسانی پاسخ‌ها
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="store-container px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section
          aria-labelledby="assessment-summary"
          className="rounded-[1.5rem] border border-[var(--border)] bg-white p-5 shadow-[0_12px_35px_rgba(55,37,43,0.05)] sm:p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                خلاصه پاسخ‌ها
              </h2>
            </div>
            <p className="text-[0.65rem] leading-5 text-[var(--muted)]">
              نتیجه هر بار از همین اطلاعات بازسازی می‌شود.
            </p>
          </div>
          <dl className="mt-5 flex flex-wrap gap-2">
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
        </section>

        {topRecommendation ? (
          <>
            <section aria-labelledby="top-match" className="mt-12">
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
          <section className="mt-12 rounded-[2rem] border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] px-6 py-14 text-center">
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
