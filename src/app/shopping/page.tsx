import type { Metadata } from "next";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import {
  ArrowLeftIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import { requireCurrentUser } from "@/features/auth/session";
import { getCareProfilesForUser } from "@/features/care-profiles/repository";
import { getActiveRecommendationProducts } from "@/features/hair-assessment/product-repository";
import { rankProducts } from "@/features/hair-assessment/recommendations";
import type {
  AssessmentAnswers,
  RecommendationWarning,
  ScoredProduct,
} from "@/features/hair-assessment/types";

export const metadata: Metadata = {
  title: "انتخاب برای خرید",
  description:
    "انتخاب پروفایل شخص موردنظر و مشاهده محصولات متناسب با اطلاعات ذخیره‌شده",
};

const numberFormatter = new Intl.NumberFormat("fa-IR");
const recommendationWarningLabels: Record<RecommendationWarning, string> = {
  INGREDIENT_REVIEW_REQUIRED:
    "سازگاری ترکیبات با شرایط ثبت‌شده پیش از خرید بررسی شود.",
  COLOR_SAFETY_UNVERIFIED:
    "ادعای سازگاری با موی رنگ‌شده در کاتالوگ تأیید نشده است.",
  FRAGRANCE_UNVERIFIED: "شدت رایحه در کاتالوگ تأیید نشده است.",
};
type StoredRecommendationProduct = Awaited<
  ReturnType<typeof getActiveRecommendationProducts>
>[number];
type ShoppingRecommendationProduct = Omit<
  StoredRecommendationProduct,
  "price"
> & {
  price: number;
};

export default async function ShoppingPage({
  searchParams,
}: {
  searchParams: Promise<{ profile?: string }>;
}) {
  const user = await requireCurrentUser("/shopping");
  const [profiles, params] = await Promise.all([
    getCareProfilesForUser(user.id),
    searchParams,
  ]);

  const selectedProfile =
    profiles.find((profile) => profile.id === params.profile) ??
    profiles.find((profile) => profile.isDefault) ??
    profiles[0];
  const hairProfile = selectedProfile?.hairProfile;
  const requiresProfessionalReview = Boolean(
    hairProfile?.requiresProfessionalReview,
  );
  const requiresIngredientReview = Boolean(
    hairProfile?.requiresIngredientReview,
  );
  const recommendationBlocked = requiresProfessionalReview;
  const hasCompleteProfile = Boolean(
    hairProfile?.hairType &&
      hairProfile.scalpType &&
      hairProfile.primaryConcern &&
      hairProfile.isColorTreated !== null &&
      hairProfile.fragrancePreference &&
      hairProfile.budgetMaximum,
  );

  let recommendations: ScoredProduct<ShoppingRecommendationProduct>[] = [];

  if (
    selectedProfile &&
    hairProfile &&
    hasCompleteProfile &&
    !recommendationBlocked
  ) {
    const answers: AssessmentAnswers = {
      hairType: hairProfile.hairType!,
      scalpType: hairProfile.scalpType!,
      primaryConcern: hairProfile.primaryConcern!,
      isColorTreated: hairProfile.isColorTreated!,
      fragrancePreference: hairProfile.fragrancePreference!,
      budgetMaximum: Number(hairProfile.budgetMaximum),
      assessmentVersion: hairProfile.assessmentVersion,
      secondaryConcerns: hairProfile.secondaryConcerns,
      isBleached: hairProfile.isBleached,
      heatStylingFrequency: hairProfile.heatStylingFrequency,
      scalpSymptoms: hairProfile.scalpSymptoms,
      hairLossPattern: hairProfile.hairLossPattern,
      specialConsiderations: hairProfile.specialConsiderations,
      safetySignals: hairProfile.safetySignals,
      requiresProfessionalReview,
      professionalReviewReason: hairProfile.professionalReviewReason,
      requiresIngredientReview,
    };
    const products = await getActiveRecommendationProducts();

    recommendations = rankProducts(
      products.map((product) => ({
        ...product,
        price: Number(product.price),
      })),
      answers,
    ).slice(0, 6);
  }

  return (
    <main id="main-content" className="flex-1">
      <section className="border-b border-[var(--border)] bg-[linear-gradient(135deg,var(--brand-50),#fff_64%,var(--blush-100))]">
        <div className="store-container grid items-center gap-7 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_auto] lg:px-8 lg:py-14">
          <div>
            <p className="text-xs font-black text-[var(--brand-700)]">
              خرید با شناخت قبلی
            </p>
            <h1 className="mt-3 text-3xl font-black text-[var(--ink)] sm:text-4xl">
              این خرید برای کیه؟
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              روی نام هر شخص بزنید تا محصولات بر اساس نوع مو، پوست سر، دغدغه‌ها
              و بودجه ذخیره‌شده همان فرد دوباره بررسی شوند.
            </p>
          </div>
          <Link
            href="/account"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-white px-5 text-xs font-black text-[var(--ink)] shadow-sm transition hover:border-[var(--brand-300)]"
          >
            مدیریت آدم‌ها و پروفایل‌ها
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>
      </section>

      <div className="store-container px-4 py-10 sm:px-6 lg:px-8">
        <section aria-labelledby="shopping-recipient-title">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                یک نفر را انتخاب کنید
              </p>
              <h2
                id="shopping-recipient-title"
                className="mt-1 text-xl font-black text-[var(--ink)]"
              >
                پروفایل‌های مراقبتی شما
              </h2>
            </div>
            <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-[0.62rem] font-bold text-[var(--muted)]">
              {numberFormatter.format(profiles.length)} نفر
            </span>
          </div>

          <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
            {profiles.map((profile) => {
              const active = profile.id === selectedProfile?.id;
              const hasInfo = Boolean(profile.hairProfile?.hairType);

              return (
                <Link
                  key={profile.id}
                  href={`/shopping?profile=${profile.id}`}
                  aria-current={active ? "true" : undefined}
                  className={`flex min-w-52 items-center gap-3 rounded-[1.25rem] border p-3 text-right transition ${
                    active
                      ? "border-[var(--brand-700)] bg-[var(--brand-50)] shadow-[0_10px_28px_rgba(23,100,94,0.1)]"
                      : "border-[var(--border)] bg-white hover:border-[var(--brand-300)]"
                  }`}
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-2xl text-sm font-black ${
                      profile.type === "SELF"
                        ? "bg-[var(--brand-100)] text-[var(--brand-800)]"
                        : "bg-[var(--blush-100)] text-[var(--ink)]"
                    }`}
                  >
                    {profile.name.slice(0, 1)}
                  </span>
                  <span>
                    <span className="block text-sm font-black text-[var(--ink)]">
                      {profile.type === "SELF"
                        ? "برای خودم"
                        : `برای ${profile.name}`}
                    </span>
                    <span className="mt-0.5 block text-[0.58rem] text-[var(--muted)]">
                      {hasInfo ? "اطلاعات مو آماده است" : "نیاز به ارزیابی مو"}
                    </span>
                  </span>
                </Link>
              );
            })}
            <Link
              href="/account#add-person-title"
              className="flex min-w-48 items-center justify-center rounded-[1.25rem] border border-dashed border-[var(--brand-300)] bg-white px-4 text-xs font-black text-[var(--brand-700)]"
            >
              + اضافه کردن فرد جدید
            </Link>
          </div>
        </section>

        {selectedProfile ? (
          hasCompleteProfile ? (
            <section
              aria-labelledby="profile-shopping-recommendations"
              className="mt-12"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-black text-[var(--brand-700)]">
                    {recommendationBlocked
                      ? "بررسی تکمیلی لازم است"
                      : "انتخاب‌های نزدیک‌تر به نیاز"}
                  </p>
                  <h2
                    id="profile-shopping-recommendations"
                    className="mt-2 text-2xl font-black text-[var(--ink)]"
                  >
                    {recommendationBlocked
                      ? "پیشنهاد خرید فعلاً متوقف است"
                      : `محصولات مناسب ${selectedProfile.name}`}
                  </h2>
                  <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                    {recommendationBlocked
                      ? "تا رفع محدودیت ایمنی، هیچ محصولی از روی این پروفایل رتبه‌بندی نمی‌شود."
                      : "این فهرست همین حالا از اطلاعات ذخیره‌شده این پروفایل بازسازی شده است."}
                  </p>
                </div>
                <Link
                  href={`/hair-assessment?profile=${selectedProfile.id}`}
                  className="text-xs font-black text-[var(--brand-700)] underline decoration-[var(--brand-300)] underline-offset-4"
                >
                  اطلاعات مو تغییر کرده؟
                </Link>
              </div>

              {!recommendationBlocked && requiresIngredientReview && (
                <IngredientReviewNotice name={selectedProfile.name} />
              )}

              {recommendationBlocked ? (
                <ProfileReviewRequired
                  name={selectedProfile.name}
                  profileId={selectedProfile.id}
                  requiresProfessionalReview={requiresProfessionalReview}
                  requiresIngredientReview={requiresIngredientReview}
                  reason={hairProfile?.professionalReviewReason}
                />
              ) : recommendations.length > 0 ? (
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {recommendations.map((recommendation, index) => (
                    <article
                      key={recommendation.product.id}
                      className="overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white shadow-[0_14px_40px_rgba(55,37,43,0.06)]"
                    >
                      <div className="relative">
                        <ProductVisual
                          categorySlug={recommendation.product.category.slug}
                          categoryName={recommendation.product.category.name}
                          image={recommendation.product.images[0]}
                        />
                        <span className="absolute right-4 top-4 rounded-full bg-[var(--brand-950)] px-3 py-1 text-[0.58rem] font-black text-white">
                          انتخاب {numberFormatter.format(index + 1)}
                        </span>
                      </div>
                      <div className="p-5">
                        <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                          {recommendation.product.brand.name}
                        </p>
                        <h3 className="mt-1 text-lg font-black leading-8 text-[var(--ink)]">
                          {recommendation.product.name}
                        </h3>
                        <div className="mt-4 rounded-2xl bg-[var(--sage-100)] p-4">
                          <div className="flex items-center gap-1.5 text-[0.6rem] font-black text-[var(--sage-700)]">
                            <CheckIcon className="size-3.5" />
                            چرا برای {selectedProfile.name}؟
                          </div>
                          <p className="mt-2 text-[0.65rem] leading-6 text-[var(--ink)]">
                            {recommendation.explanation}
                          </p>
                        </div>
                        <RecommendationWarnings
                          warnings={recommendation.warnings}
                        />
                        <div className="mt-5 flex items-end justify-between gap-3">
                          <p className="text-base font-black text-[var(--ink)]">
                            <bdi className="persian-numeral">
                              {numberFormatter.format(
                                recommendation.product.price,
                              )}
                            </bdi>{" "}
                            <span className="text-[0.62rem] font-medium">
                              تومان
                            </span>
                          </p>
                          <span className="rounded-full bg-[var(--brand-50)] px-2.5 py-1 text-[0.58rem] font-black text-[var(--brand-800)]">
                            امتیاز {numberFormatter.format(recommendation.score)}
                          </span>
                        </div>
                        <div className="mt-4 border-t border-[var(--border-soft)] pt-4">
                          <AddToCartButton
                            productId={recommendation.product.id}
                            disabled={
                              recommendation.product.availability !==
                                "IN_STOCK" &&
                              recommendation.product.availability !== "LIMITED"
                            }
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyRecommendations name={selectedProfile.name} />
              )}
            </section>
          ) : (
            <section className="mt-12 overflow-hidden rounded-[2rem] border border-[var(--brand-200)] bg-[var(--brand-50)]">
              <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <div className="grid size-11 place-items-center rounded-2xl bg-white text-[var(--brand-700)] shadow-sm">
                    <SparklesIcon className="size-5" />
                  </div>
                  <h2 className="mt-5 text-2xl font-black text-[var(--ink)]">
                    اول موهای {selectedProfile.name} را بهتر بشناسیم
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                    هنوز اطلاعات کافی برای پیشنهاد شخصی این پروفایل نداریم.
                    ارزیابی را یک‌بار کامل کنید؛ نتیجه برای خریدهای بعدی ذخیره
                    می‌شود.
                  </p>
                </div>
                <Link
                  href={`/hair-assessment?profile=${selectedProfile.id}`}
                  className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)]"
                >
                  شروع ارزیابی {selectedProfile.name}
                  <ArrowLeftIcon className="size-4" />
                </Link>
              </div>
            </section>
          )
        ) : (
          <section className="mt-12 rounded-[2rem] border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] p-8 text-center">
            <h2 className="text-xl font-black text-[var(--ink)]">
              هنوز پروفایلی در حساب شما نیست
            </h2>
            <Link
              href="/account"
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[var(--brand-700)] px-5 text-xs font-black text-white"
            >
              ساخت اولین پروفایل
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}

function EmptyRecommendations({ name }: { name: string }) {
  return (
    <div className="mt-6 rounded-[1.75rem] border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] p-8 text-center">
      <h3 className="text-lg font-black text-[var(--ink)]">
        محصول سازگاری برای {name} پیدا نشد
      </h3>
      <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
        در حال حاضر محصولی که از همه فیلترهای این پروفایل عبور کند در کاتالوگ
        فعال نیست.
      </p>
    </div>
  );
}

function ProfileReviewRequired({
  name,
  profileId,
  requiresProfessionalReview,
  requiresIngredientReview,
  reason,
}: {
  name: string;
  profileId: string;
  requiresProfessionalReview: boolean;
  requiresIngredientReview: boolean;
  reason?: string | null;
}) {
  return (
    <div className="mt-6 rounded-[1.75rem] border border-amber-200 bg-amber-50 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-amber-800 shadow-sm">
          <ShieldCheckIcon className="size-6" />
        </span>
        <div>
          <p className="text-xs font-black text-amber-800">
            توقف ایمن پیشنهاد محصول
          </p>
          <h3 className="mt-2 text-xl font-black leading-9 text-[var(--ink)]">
            پیش از خرید برای {name} یک بررسی تکمیلی لازم است
          </h3>
          <p className="mt-2 max-w-3xl text-xs leading-7 text-amber-950">
            {requiresProfessionalReview
              ? "به‌دلیل نشانه یا اطلاعات تکمیلی موردنیاز، ابتدا باید پزشک یا متخصص پوست و مو وضعیت را بررسی کند."
              : "سازگاری ترکیبات محصولات باید پیش از انتخاب، به‌صورت دقیق بررسی شود."}
            {requiresProfessionalReview &&
              requiresIngredientReview &&
              " بررسی ترکیبات نیز جداگانه لازم است."}
          </p>
          {reason && (
            <p className="mt-3 rounded-xl bg-white/75 px-3 py-2 text-xs leading-6 text-[var(--ink)]">
              <span className="font-black">دلیل ثبت‌شده: </span>
              {reason}
            </p>
          )}
          <Link
            href={`/hair-assessment?profile=${profileId}`}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-amber-900 px-5 text-xs font-black text-white"
          >
            بازبینی ارزیابی
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function IngredientReviewNotice({ name }: { name: string }) {
  return (
    <div className="mt-6 flex items-start gap-3 rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-amber-800 shadow-sm">
        <ShieldCheckIcon className="size-5" />
      </span>
      <div>
        <p className="text-xs font-black text-amber-900">
          گزینه‌ها برای {name} نمایش داده شده‌اند
        </p>
        <p className="mt-1 max-w-3xl text-[0.68rem] leading-6 text-amber-950">
          این رتبه‌بندی تأیید ایمنی ترکیبات نیست. برچسب هر محصول باید پیش از
          خرید با حساسیت یا شرایط ثبت‌شده تطبیق داده شود.
        </p>
      </div>
    </div>
  );
}

function RecommendationWarnings({
  warnings,
}: {
  warnings: RecommendationWarning[];
}) {
  if (warnings.length === 0) return null;

  return (
    <ul className="mt-3 space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[0.58rem] leading-5 text-amber-950">
      {warnings.map((warning) => (
        <li key={warning}>• {recommendationWarningLabels[warning]}</li>
      ))}
    </ul>
  );
}
