export default function RecommendationLoading() {
  return (
    <main id="main-content" className="store-container px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse">
        <div className="h-4 w-32 rounded-full bg-[var(--border)]" />
        <div className="mt-7 h-12 max-w-xl rounded-2xl bg-[var(--border)]" />
        <div className="mt-4 h-5 max-w-2xl rounded-full bg-[var(--border-soft)]" />
        <div className="mt-10 h-32 rounded-3xl bg-white" />
        <div className="mt-10 grid overflow-hidden rounded-[2rem] border border-[var(--border)] bg-white lg:grid-cols-2">
          <div className="aspect-[4/3] bg-[var(--brand-100)]" />
          <div className="space-y-4 p-8">
            <div className="h-4 w-28 rounded-full bg-[var(--border)]" />
            <div className="h-9 w-3/4 rounded-xl bg-[var(--border)]" />
            <div className="h-20 rounded-2xl bg-[var(--border-soft)]" />
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        در حال آماده‌سازی پیشنهادهای شما
      </p>
    </main>
  );
}
