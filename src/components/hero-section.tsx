import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon, CheckIcon } from "./icons";
import { AssessmentPreviewCard } from "./assessment-preview-card";

const ASSESSMENT_ROUTE = "/hair-assessment";

const trustIndicators = [
  "گفت‌وگوی تطبیقی و کوتاه",
  "بدون نیاز به ثبت‌نام اولیه",
  "پیشنهادهای کاملاً با دلیل و منطق",
] as const;

export function HeroSection() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="store-container px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8"
    >
      <div className="home-hero-frame">
        <div className="home-hero-grid">
          <div className="home-hero-copy">
            <p className="inline-flex w-fit items-center gap-2 text-xs font-black text-[var(--brand-700)]">
              <span
                aria-hidden="true"
                className="h-px w-7 bg-[var(--brand-300)]"
              />
              شناخت نیازهای موی تو
            </p>

            <h1
              id="home-hero-title"
              className="text-balance mt-5 max-w-xl text-[clamp(2.15rem,3.3vw,2.85rem)] font-extrabold leading-[1.48] tracking-[-0.02em] text-[var(--ink)]"
            >
              <span className="lg:block">موهات دقیقاً به چی نیاز دارن؟</span>{" "}
              <span className="lg:block">فرمول اختصاصی تو پیش ماست.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[var(--muted)] sm:text-base sm:leading-9">
              با دستیار هوشمند گفت‌وگو کن تا نوع مو، وضعیت پوست سر، دغدغه‌ها،
              محدودیت‌های ایمنی، بودجه و ترجیحاتت مرحله‌به‌مرحله کشف شوند.
            </p>

            <div className="mt-7 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
              <Link
                href={ASSESSMENT_ROUTE}
                className="home-hero-primary-action"
              >
                ساخت روتین موی من
                <ArrowLeftIcon className="size-4" />
              </Link>
              <Link
                href="#how-it-works"
                className="home-hero-secondary-action"
              >
                ما چطور بهت پیشنهاد می‌دیم؟
                <ArrowLeftIcon className="size-3.5" />
              </Link>
            </div>

            <TrustIndicators />
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-image-shell">
              <Image
                src="/images/routinob-hair-hero.png"
                alt="تصویر پرتره با تمرکز بر بافت طبیعی و موج‌دار مو"
                width={1254}
                height={1254}
                preload
                sizes="(max-width: 1023px) calc(100vw - 2rem), (max-width: 1312px) 46vw, 604px"
                className="home-hero-image"
              />
            </div>
            <div className="home-hero-preview">
              <AssessmentPreviewCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustIndicators() {
  return (
    <ul
      aria-label="ویژگی‌های ارزیابی روتینوب"
      className="mt-7 flex flex-wrap gap-x-4 gap-y-2.5 text-[0.72rem] font-bold text-[var(--muted)]"
    >
      {trustIndicators.map((indicator) => (
        <li key={indicator} className="inline-flex items-center gap-1.5">
          <span className="grid size-5 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-white text-[var(--sage-700)]">
            <CheckIcon className="size-3" />
          </span>
          {indicator}
        </li>
      ))}
    </ul>
  );
}
