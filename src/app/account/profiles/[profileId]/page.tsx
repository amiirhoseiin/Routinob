import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { requireCurrentUser } from "@/features/auth/session";
import { getCareProfileForUser } from "@/features/care-profiles/repository";
import { ProfileDetailsForm } from "../../profile-details-form";

export const metadata: Metadata = {
  title: "جزئیات پروفایل مراقبتی",
};

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function CareProfileDetailsPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  const user = await requireCurrentUser(`/account/profiles/${profileId}`);
  const profile = await getCareProfileForUser(user.id, profileId);

  if (!profile) notFound();

  return (
    <main id="main-content" className="flex-1">
      <div className="store-container px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--brand-700)]"
        >
          <ArrowRightIcon className="size-4" />
          بازگشت به حساب من
        </Link>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[0.72fr_1.28fr]">
          <aside className="rounded-[1.75rem] bg-[var(--brand-950)] p-6 text-white lg:sticky lg:top-28">
            <span className="grid size-14 place-items-center rounded-2xl bg-white/10 text-xl font-black text-[var(--brand-200)]">
              {profile.name.slice(0, 1)}
            </span>
            <p className="mt-6 text-xs font-black text-[var(--blush-300)]">
              {profile.type === "SELF"
                ? "پروفایل خودم"
                : profile.relationshipLabel || "پروفایل فرد دیگر"}
            </p>
            <h1 className="mt-2 text-3xl font-black">{profile.name}</h1>
            <p className="mt-3 text-xs leading-6 text-white/60">
              {numberFormatter.format(profile._count.assessments)} ارزیابی برای
              این پروفایل ذخیره شده است.
            </p>

            <div className="mt-6 rounded-2xl bg-white/8 p-4">
              <div className="flex items-center gap-2 text-xs font-black text-[var(--brand-200)]">
                <CheckIcon className="size-4" />
                جداسازی کامل اطلاعات
              </div>
              <p className="mt-2 text-[0.65rem] leading-5 text-white/55">
                پاسخ‌ها و تجربه‌های این شخص فقط برای پیشنهادهای همین پروفایل
                استفاده می‌شوند.
              </p>
            </div>

            <Link
              href={`/hair-assessment?profile=${profile.id}`}
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-4 text-xs font-black text-[var(--brand-950)]"
            >
              ارزیابی مو برای {profile.name}
            </Link>
          </aside>

          <section className="rounded-[1.75rem] border border-[var(--border)] bg-white p-6 shadow-[0_18px_50px_rgba(55,37,43,0.07)] sm:p-8">
            <p className="text-xs font-black text-[var(--brand-700)]">
              اطلاعات ماندگار پروفایل
            </p>
            <h2 className="mt-2 text-2xl font-black text-[var(--ink)]">
              نام، نسبت و تجربه‌های قبلی
            </h2>
            <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
              پاسخ‌های ساختاریافته ارزیابی به‌صورت خودکار ذخیره می‌شوند. اینجا
              می‌توانید اطلاعات توصیفی را هم برای مراجعه‌های بعدی نگه دارید.
            </p>

            <div className="mt-7">
              <ProfileDetailsForm
                profile={{
                  id: profile.id,
                  name: profile.name,
                  type: profile.type,
                  relationshipLabel: profile.relationshipLabel,
                  experienceNotes:
                    profile.hairProfile?.experienceNotes ?? null,
                }}
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
