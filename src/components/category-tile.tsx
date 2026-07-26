import Link from "next/link";
import { ArrowLeftIcon } from "./icons";

type CategoryTileProps = {
  title: string;
  eyebrow: string;
  accent: string;
  active?: boolean;
  href?: string;
  monogram: string;
};

export function CategoryTile({
  title,
  eyebrow,
  accent,
  active = false,
  href,
  monogram,
}: CategoryTileProps) {
  const content = (
    <>
      <div
        aria-hidden="true"
        className="absolute -left-10 -top-12 size-32 rounded-full opacity-50 blur-2xl transition-transform duration-500 group-hover:scale-125"
        style={{ backgroundColor: accent }}
      />
      <div className="relative flex min-h-48 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <span
            className="grid size-14 place-items-center rounded-[1.25rem] text-xl font-black shadow-sm"
            style={{ backgroundColor: accent, color: "var(--brand-950)" }}
          >
            {monogram}
          </span>
          <span
            className={
              active
                ? "rounded-full bg-[var(--sage-100)] px-2.5 py-1 text-[0.65rem] font-bold text-[var(--sage-700)]"
                : "rounded-full bg-white/75 px-2.5 py-1 text-[0.65rem] font-bold text-[var(--muted)]"
            }
          >
            {active ? "فعال" : "به‌زودی"}
          </span>
        </div>
        <div>
          <p className="text-xs font-medium text-[var(--muted)]">{eyebrow}</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <h3 className="text-xl font-extrabold text-[var(--ink)]">
              {title}
            </h3>
            {active && (
              <ArrowLeftIcon className="size-5 text-[var(--brand-700)] transition-transform group-hover:-translate-x-1" />
            )}
          </div>
        </div>
      </div>
    </>
  );

  const className =
    "group relative overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white p-5 text-right shadow-[0_12px_36px_rgba(55,37,43,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(55,37,43,0.1)]";

  if (active && href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <div aria-disabled="true" className={`${className} cursor-default`}>
      {content}
    </div>
  );
}
