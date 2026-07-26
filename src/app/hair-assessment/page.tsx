import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import { AssessmentForm } from "./assessment-form";

export const metadata: Metadata = {
  title: "ارزیابی هوشمند مو",
  description: "شش سؤال کوتاه برای دریافت پیشنهاد شخصی محصولات مراقبت از مو",
};

export default function HairAssessmentPage() {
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
                پاسخ‌ها به معیارهای مشخص تبدیل می‌شوند تا محصولات ناسازگار حذف
                و بهترین تطابق‌ها برای شما مرتب شوند.
              </p>

              <ul className="mt-7 space-y-4 text-xs font-medium text-white/75">
                {[
                  "فقط شش سؤال کوتاه",
                  "فیلتر بر اساس بودجه و ترجیحات",
                  "دلیل روشن برای هر پیشنهاد",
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

            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-white p-4">
              <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-[var(--sage-700)]" />
              <p className="text-[0.68rem] leading-6 text-[var(--muted)]">
                برای دریافت نتیجه نیازی به ساخت حساب کاربری یا وارد کردن اطلاعات
                تماس نیست.
              </p>
            </div>

            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] transition hover:text-[var(--brand-700)]"
            >
              <ArrowRightIcon className="size-4" />
              بازگشت به فروشگاه
            </Link>
          </aside>

          <section
            aria-label="پرسش‌نامه ارزیابی مو"
            className="overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-white shadow-[0_24px_70px_rgba(55,37,43,0.09)]"
          >
            <AssessmentForm />
          </section>
        </div>
      </div>
    </main>
  );
}
