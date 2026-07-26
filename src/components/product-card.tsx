import Link from "next/link";
import { ArrowLeftIcon, CheckIcon } from "./icons";

type ProductCardProps = {
  product: {
    id: string;
    name: string;
    shortDescription: string | null;
    price: number;
    category: { name: string; slug: string };
    brand: { name: string };
  };
  featured?: boolean;
  showAssessmentAction?: boolean;
};

const priceFormatter = new Intl.NumberFormat("fa-IR");

const paletteByCategory: Record<string, [string, string]> = {
  shampoo: ["#dff1ed", "#a9d5cc"],
  conditioner: ["#f9e8eb", "#edbdc6"],
  "hair-mask": ["#f8edd8", "#e9d09d"],
  "hair-serum": ["#ece8f5", "#cfc4e4"],
  "scalp-tonic": ["#e2eff3", "#b5d5dc"],
};

export function ProductVisual({
  categorySlug,
  categoryName,
  priority = false,
}: {
  categorySlug: string;
  categoryName: string;
  priority?: boolean;
}) {
  const [from, to] = paletteByCategory[categorySlug] ?? [
    "#dff1ed",
    "#b6ddd6",
  ];

  return (
    <div
      role="img"
      aria-label={`نمایش نمادین محصول در دسته ${categoryName}`}
      className="product-visual aspect-[4/3] w-full"
      style={
        {
          "--product-from": from,
          "--product-to": to,
          contentVisibility: priority ? "visible" : "auto",
        } as React.CSSProperties
      }
    >
      <div className="product-bottle" />
      <span className="absolute bottom-4 right-4 rounded-full border border-white/50 bg-white/55 px-3 py-1 text-[0.62rem] font-bold text-[var(--brand-800)] backdrop-blur">
        {categoryName}
      </span>
    </div>
  );
}

export function ProductCard({
  product,
  featured = false,
  showAssessmentAction = true,
}: ProductCardProps) {
  return (
    <article
      className={`group overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white shadow-[0_12px_36px_rgba(55,37,43,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_52px_rgba(55,37,43,0.11)] ${
        featured ? "md:grid md:grid-cols-[0.9fr_1.1fr]" : ""
      }`}
    >
      <ProductVisual
        categorySlug={product.category.slug}
        categoryName={product.category.name}
        priority={featured}
      />
      <div className="flex min-h-60 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[var(--brand-700)]">
            {product.brand.name}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-100)] px-2.5 py-1 text-[0.62rem] font-bold text-[var(--sage-700)]">
            <CheckIcon className="size-3" />
            در کاتالوگ
          </span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-8 text-[var(--ink)]">
          {product.name}
        </h3>
        {product.shortDescription && (
          <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--muted)]">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.62rem] text-[var(--muted)]">قیمت محصول</p>
            <p className="mt-1 text-base font-black text-[var(--ink)]">
              <bdi className="persian-numeral">
                {priceFormatter.format(product.price)}
              </bdi>{" "}
              <span className="text-xs font-medium">تومان</span>
            </p>
          </div>
          {showAssessmentAction && (
            <Link
              href="/hair-assessment"
              aria-label={`بررسی تناسب ${product.name} برای من`}
              className="grid size-11 place-items-center rounded-full border border-[var(--border)] text-[var(--brand-700)] transition group-hover:border-[var(--brand-700)] group-hover:bg-[var(--brand-700)] group-hover:text-white"
            >
              <ArrowLeftIcon className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
