"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

export default function RecommendationError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="store-container px-4 py-20 text-center sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-[2rem] border border-red-100 bg-white p-8 shadow-sm">
        <p className="text-xs font-black text-red-700">مشکلی پیش آمده</p>
        <h1 className="mt-3 text-2xl font-black text-[var(--ink)]">
          پیشنهادها فعلاً بارگذاری نشدند
        </h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          اطلاعات ارزیابی شما از بین نرفته است. چند لحظه دیگر دوباره تلاش کنید.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-full bg-[var(--brand-700)] px-5 text-sm font-black text-white"
          >
            تلاش دوباره
          </button>
          <Link
            href="/hair-assessment"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--border)] px-5 text-sm font-bold text-[var(--ink)]"
          >
            ارزیابی تازه
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
