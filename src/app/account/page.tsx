import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { requireCurrentUser } from "@/features/auth/session";
import { getCareProfilesForUser } from "@/features/care-profiles/repository";
import type {
  HairType,
  PrimaryConcern,
  ScalpType,
} from "@/features/hair-assessment/types";
import { AddCareProfileForm } from "./add-care-profile-form";
import { signOutAction } from "./actions";

export const metadata: Metadata = {
  title: "حساب من",
  description: "مدیریت پروفایل‌های مراقبتی و اطلاعات شخصی در روتینوب",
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

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function AccountPage() {
  const user = await requireCurrentUser("/account");
  const profiles = await getCareProfilesForUser(user.id);

  return (
    <main id="main-content" className="flex-1">
      <section className="border-b border-[var(--border)] bg-[linear-gradient(135deg,var(--brand-50),#fff_64%,var(--sage-100))]">
        <div className="store-container px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black text-[var(--brand-700)]">
                خانه شخصی شما در روتینوب
              </p>
              <h1 className="mt-3 text-3xl font-black text-[var(--ink)] sm:text-4xl">
                سلام {user.name ?? "همراه روتینوب"}!
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
                اینجا اطلاعات مو و تجربه‌های هر شخص جدا نگهداری می‌شود تا دفعه
                بعد، بدون شروع از صفر انتخاب کنید.
              </p>
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center rounded-full border border-[var(--border)] bg-white px-4 text-xs font-bold text-[var(--muted)] transition hover:border-[var(--brand-300)] hover:text-[var(--brand-700)]"
              >
                خروج از حساب
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="store-container px-4 py-10 sm:px-6 lg:px-8">
        <section aria-labelledby="care-profiles-title">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black text-[var(--brand-700)]">
                آدم‌های مهم زندگی شما
              </p>
              <h2
                id="care-profiles-title"
                className="mt-2 text-2xl font-black text-[var(--ink)]"
              >
                انتخاب‌ها برای چه کسی است؟
              </h2>
            </div>
            <Link
              href="/shopping"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-xs font-black text-white shadow-[var(--shadow-brand)]"
            >
              رفتن به انتخاب برای خرید
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {profiles.map((profile) => {
              const hairProfile = profile.hairProfile;
              const hasCompleteHairProfile = Boolean(
                hairProfile?.hairType &&
                  hairProfile.scalpType &&
                  hairProfile.primaryConcern &&
                  hairProfile.isColorTreated !== null &&
                  hairProfile.fragrancePreference &&
                  hairProfile.budgetMaximum,
              );

              return (
                <article
                  key={profile.id}
                  className="flex min-h-72 flex-col rounded-[1.6rem] border border-[var(--border)] bg-white p-5 shadow-[0_12px_36px_rgba(55,37,43,0.05)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`grid size-12 place-items-center rounded-2xl text-sm font-black ${
                          profile.type === "SELF"
                            ? "bg-[var(--brand-100)] text-[var(--brand-800)]"
                            : "bg-[var(--blush-100)] text-[var(--ink)]"
                        }`}
                      >
                        {profile.name.slice(0, 1)}
                      </span>
                      <div>
                        <h3 className="text-lg font-black text-[var(--ink)]">
                          {profile.name}
                        </h3>
                        <p className="text-[0.62rem] text-[var(--muted)]">
                          {profile.type === "SELF"
                            ? "پروفایل خودم"
                            : profile.relationshipLabel || "فرد دیگر"}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[0.58rem] font-bold text-[var(--muted)]">
                      {numberFormatter.format(profile._count.assessments)} ارزیابی
                    </span>
                  </div>

                  {hasCompleteHairProfile && hairProfile ? (
                    <div className="mt-5 rounded-2xl bg-[var(--brand-50)] p-4">
                      <div className="flex items-center gap-1.5 text-[0.62rem] font-black text-[var(--sage-700)]">
                        <CheckIcon className="size-3.5" />
                        اطلاعات مو آماده استفاده است
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <ProfileChip
                          label={hairLabels[hairProfile.hairType!]}
                        />
                        <ProfileChip
                          label={scalpLabels[hairProfile.scalpType!]}
                        />
                        <ProfileChip
                          label={concernLabels[hairProfile.primaryConcern!]}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-2xl border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] p-4">
                      <p className="text-xs font-black text-[var(--brand-800)]">
                        هنوز موهای {profile.name} را نمی‌شناسیم
                      </p>
                      <p className="mt-1 text-[0.62rem] leading-5 text-[var(--muted)]">
                        یک ارزیابی کوتاه انجام دهید تا این پروفایل برای دفعات
                        بعد آماده شود.
                      </p>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Link
                      href={`/hair-assessment?profile=${profile.id}`}
                      className="inline-flex min-h-9 items-center rounded-full bg-[var(--brand-700)] px-3 text-[0.62rem] font-black text-white"
                    >
                      {hasCompleteHairProfile
                        ? "به‌روزرسانی شناخت مو"
                        : "شروع شناخت مو"}
                    </Link>
                    <Link
                      href={`/account/profiles/${profile.id}`}
                      className="inline-flex min-h-9 items-center rounded-full border border-[var(--border)] px-3 text-[0.62rem] font-black text-[var(--ink)]"
                    >
                      جزئیات پروفایل
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="add-person-title"
          className="mt-10 overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--background)]"
        >
          <div className="grid gap-6 p-6 lg:grid-cols-[0.7fr_1.3fr] lg:p-8">
            <div className="rounded-2xl bg-[var(--brand-950)] p-5 text-white">
              <SparklesIcon className="size-5 text-[var(--blush-300)]" />
              <p className="mt-5 text-[0.65rem] font-black text-[var(--blush-300)]">
                خرید برای یک نفر دیگر
              </p>
              <h2
                id="add-person-title"
                className="mt-2 text-xl font-black leading-8"
              >
                اسمش را اضافه کن؛ اطلاعاتش برای خودش می‌ماند
              </h2>
              <p className="mt-2 text-xs leading-6 text-white/60">
                بعداً در صفحه خرید فقط روی نام او بزنید تا پیشنهادها بر اساس
                همان پروفایل ساخته شوند.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-black text-[var(--ink)]">
                اضافه کردن فرد جدید
              </h3>
              <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                فقط نام الزامی است؛ نسبت کمک می‌کند راحت‌تر او را پیدا کنید.
              </p>
              <AddCareProfileForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ProfileChip({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-[var(--brand-100)] bg-white px-2.5 py-1 text-[0.58rem] font-bold text-[var(--brand-800)]">
      {label}
    </span>
  );
}
