import Link from "next/link";
import { CheckIcon, SparklesIcon } from "@/components/icons";

export function AccountAccessShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="flex-1 bg-[radial-gradient(circle_at_80%_0%,var(--brand-100),transparent_34rem)]"
    >
      <div className="store-container grid min-h-[calc(100vh-4.5rem)] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <section className="relative isolate overflow-hidden rounded-[2rem] bg-[var(--brand-950)] p-7 text-white shadow-[0_28px_80px_rgba(10,48,46,0.2)] sm:p-9">
          <div className="absolute -left-20 -top-24 -z-10 size-72 rounded-full bg-[var(--brand-500)]/35 blur-3xl" />
          <div className="grid size-12 place-items-center rounded-2xl bg-white/10 text-[var(--blush-300)]">
            <SparklesIcon className="size-5" />
          </div>
          <p className="mt-7 text-xs font-black text-[var(--blush-300)]">
            حساب شخصی روتینوب
          </p>
          <h1 className="text-balance mt-3 text-3xl font-black leading-[1.6] sm:text-4xl">
            انتخاب‌های امروز، شناخت بهتر برای دفعه بعد
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-8 text-white/60">
            اطلاعات هر شخص در پروفایل جداگانه می‌ماند؛ بنابراین پیشنهادهای شما
            با پیشنهادهایی که برای اعضای خانواده یا دوستان می‌گیرید، مخلوط
            نمی‌شود.
          </p>
          <ul className="mt-8 grid gap-3 text-xs text-white/75 sm:grid-cols-2">
            {[
              "پروفایل اختصاصی برای خودتان",
              "افزودن افراد دیگر با نام",
              "ذخیره آخرین شناخت مو",
              "استفاده دوباره هنگام خرید",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-white/10 text-[var(--brand-200)]">
                  <CheckIcon className="size-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-lg rounded-[2rem] border border-[var(--border)] bg-white p-6 shadow-[0_22px_65px_rgba(55,37,43,0.09)] sm:p-8">
          <p className="text-xs font-black text-[var(--brand-700)]">{eyebrow}</p>
          <h2 className="mt-2 text-2xl font-black text-[var(--ink)]">{title}</h2>
          <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
            {description}
          </p>
          <div className="mt-7">{children}</div>
          <Link
            href="/"
            className="mt-6 block text-center text-[0.68rem] font-bold text-[var(--muted)] hover:text-[var(--brand-700)]"
          >
            بازگشت به فروشگاه
          </Link>
        </section>
      </div>
    </main>
  );
}
