import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { getCurrentUser } from "@/features/auth/session";
import { getCareProfilesForUser } from "@/features/care-profiles/repository";
import { AssessmentAgent } from "./assessment-agent";
import { AssessmentForm } from "./assessment-form";

export const metadata: Metadata = {
  title: "ارزیابی هوشمند مو",
  description:
    "گفت‌وگوی هوشمند برای شناخت ویژگی‌های مو و دریافت پیشنهاد شخصی محصولات مراقبت از مو",
};

export default async function HairAssessmentPage({
  searchParams,
}: {
  searchParams: Promise<{ profile?: string; mode?: string }>;
}) {
  const [user, params] = await Promise.all([
    getCurrentUser(),
    searchParams,
  ]);
  const profiles = user ? await getCareProfilesForUser(user.id) : [];
  const requestedProfileId = profiles.some(
    (profile) => profile.id === params.profile,
  )
    ? params.profile
    : undefined;
  const useQuestionnaire = params.mode === "form";
  const assessmentProfiles = profiles.map((profile) => ({
    id: profile.id,
    name: profile.name,
    type: profile.type,
    relationshipLabel: profile.relationshipLabel,
    hasHairProfile: Boolean(profile.hairProfile?.hairType),
  }));

  return (
    <main
      id="main-content"
      className="bg-[radial-gradient(circle_at_85%_0%,_var(--brand-100),_transparent_34rem)]"
    >
      <div className="store-container px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
        <nav aria-label="مسیر صفحه" className="mb-7">
          <ol className="flex items-center gap-2 text-[0.68rem] font-medium text-[var(--muted)]">
            <li>
              <Link href="/" className="transition hover:text-[var(--brand-700)]">
                خانه
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-bold text-[var(--ink)]">
              ارزیابی مو
            </li>
          </ol>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <aside className="lg:sticky lg:top-40">
            <div className="rounded-[1.75rem] bg-[var(--brand-950)] p-6 text-white sm:p-8">
              <div className="grid size-11 place-items-center rounded-2xl bg-white/10 text-[var(--blush-300)]">
                <SparklesIcon className="size-5" />
              </div>
              <p className="mt-6 text-xs font-black text-[var(--blush-300)]">
                پروفایل مراقبت شخصی شما
              </p>
              <h1 className="text-balance mt-3 text-3xl font-extrabold leading-[1.6]">
                انتخاب بهتر، با شناخت دقیق‌تر موهایت
              </h1>
              <p className="mt-4 text-sm leading-8 text-white/60">
                با زبان خودت توضیح بده؛ دستیار ویژگی‌ها را کشف و به معیارهای
                مشخص تبدیل می‌کند تا انتخاب نهایی همچنان دقیق و قابل توضیح
                بماند.
              </p>

              <ul className="mt-7 space-y-4 text-xs font-medium text-white/75">
                {[
                  "سؤال‌های تطبیقی، فقط در صورت نیاز",
                  "تأیید و اصلاح نتیجه توسط شما",
                  "انتخاب محصول با قواعد قطعی و شفاف",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="grid size-6 place-items-center rounded-full bg-white/10 text-[var(--blush-300)]">
                      <CheckIcon className="size-3.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {user ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[var(--brand-200)] bg-[var(--brand-50)] p-4">
                <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-[var(--sage-700)]" />
                <p className="text-[0.68rem] leading-6 text-[var(--muted)]">
                  وارد حساب {user.name ?? "خودتان"} هستید. نتیجه این ارزیابی
                  برای شخصی که انتخاب می‌کنید ذخیره می‌شود و دفعه بعد دوباره
                  قابل استفاده است.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-[var(--sage-700)]" />
                  <p className="text-[0.68rem] leading-6 text-[var(--muted)]">
                    بدون حساب هم نتیجه را می‌بینید؛ برای ذخیره اطلاعات خودتان
                    یا افراد دیگر و استفاده در خریدهای بعدی، وارد حساب شوید.
                  </p>
                </div>
                <Link
                  href="/account/sign-up?next=/hair-assessment"
                  className="mt-3 inline-flex min-h-9 items-center rounded-full bg-[var(--brand-700)] px-3 text-[0.62rem] font-black text-white"
                >
                  عضویت و ذخیره اطلاعات
                </Link>
              </div>
            )}

            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] transition hover:text-[var(--brand-700)]"
            >
              <ArrowRightIcon className="size-4" />
              بازگشت به فروشگاه
            </Link>
          </aside>

          <section
            aria-label={
              useQuestionnaire
                ? "پرسش‌نامه ارزیابی مو"
                : "گفت‌وگوی هوشمند ارزیابی مو"
            }
            className="overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-white shadow-[0_24px_70px_rgba(55,37,43,0.09)]"
          >
            {useQuestionnaire ? (
              <>
                <div className="border-b border-[var(--border)] bg-[var(--brand-50)] px-5 py-3 text-center text-[0.62rem] text-[var(--muted)]">
                  مسیر پرسشنامه‌ای فعال است.{" "}
                  <Link
                    href="/hair-assessment"
                    className="font-black text-[var(--brand-700)] underline underline-offset-4"
                  >
                    بازگشت به دستیار هوشمند
                  </Link>
                </div>
                <AssessmentForm
                  profiles={assessmentProfiles}
                  defaultProfileId={requestedProfileId}
                />
              </>
            ) : (
              <AssessmentAgent
                profiles={assessmentProfiles}
                defaultProfileId={requestedProfileId}
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
