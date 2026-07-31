export default function AppLoading() {
  return (
    <main
      id="main-content"
      className="grid min-h-[55vh] place-items-center px-5 py-16"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="text-center">
        <span className="mx-auto block size-8 animate-spin rounded-full border-2 border-[var(--brand-200)] border-t-[var(--brand-700)]" />
        <p className="mt-4 text-sm font-bold text-[var(--muted)]">
          در حال آماده‌سازی روتینوب…
        </p>
      </div>
    </main>
  );
}
