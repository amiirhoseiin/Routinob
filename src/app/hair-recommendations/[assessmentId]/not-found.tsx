import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

export default function RecommendationNotFound() {
  return (
    <main id="main-content" className="store-container px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-[var(--border)] bg-white p-8 shadow-sm">
        <p className="text-xs font-black text-[var(--brand-700)]">
          ارزیابی پیدا نشد
        </p>
        <h1 className="mt-3 text-2xl font-black text-[var(--ink)]">
          این نتیجه دیگر در دسترس نیست
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          یک ارزیابی کوتاه تازه انجام دهید تا پیشنهادهای مناسب شما ساخته شوند.
        </p>
        <Link
          href="/hair-assessment"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-sm font-black text-white"
        >
          شروع ارزیابی
          <ArrowLeftIcon className="size-4" />
        </Link>
      </div>
    </main>
  );
}
