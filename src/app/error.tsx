"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Routinob route failed to render.", error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="grid min-h-[55vh] place-items-center px-5 py-16"
    >
      <section className="w-full max-w-xl rounded-[2rem] border border-red-100 bg-white p-7 text-center shadow-[var(--shadow-soft)] sm:p-10">
        <p className="text-xs font-black text-red-700">خطا در بارگذاری</p>
        <h1 className="mt-3 text-2xl font-black text-[var(--ink)]">
          این بخش کامل بارگذاری نشد
        </h1>
        <p className="mt-3 text-sm leading-8 text-[var(--muted)]">
          اتصال به سرور یا پایگاه داده را بررسی کنید و دوباره تلاش کنید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              reset();
              window.location.reload();
            }}
            className="min-h-11 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white"
          >
            تلاش دوباره
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-6 text-sm font-bold text-[var(--ink)]"
          >
            بازگشت به خانه
          </Link>
        </div>
      </section>
    </main>
  );
}
