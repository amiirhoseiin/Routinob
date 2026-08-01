"use client";

import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "./add-to-cart-button";
import { ArrowLeftIcon, CheckIcon } from "./icons";

type ProductImage = {
  url: string;
  altText: string | null;
};

type ProductCardProps = {
  product: {
    id: string;
    slug: string;
    name: string;
    shortDescription: string | null;
    price: number;
    priceConfidence?: "VERIFIED" | "ESTIMATED";
    priceCheckedAt?: Date | string | null;
    sizeValue?: number | string | null;
    sizeUnit?: "ML" | "GRAM" | "COUNT" | null;
    availability?: "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK" | "UNKNOWN";
    requiresProfessionalReview: boolean;
    images?: ProductImage[];
    category: { name: string; slug: string };
    brand: { name: string };
  };
  featured?: boolean;
  showAssessmentAction?: boolean;
  showCartAction?: boolean;
};

const priceFormatter = new Intl.NumberFormat("fa-IR");
const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
});
const sizeFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});

const paletteByCategory: Record<string, [string, string]> = {
  shampoo: ["#dff1ed", "#a9d5cc"],
  conditioner: ["#f9e8eb", "#edbdc6"],
  "hair-mask": ["#f8edd8", "#e9d09d"],
  "hair-serum": ["#ece8f5", "#cfc4e4"],
  "hair-oil": ["#f5eadf", "#dfc19f"],
  "leave-in": ["#e9eff7", "#c7d5e7"],
  "scalp-tonic": ["#e2eff3", "#b5d5dc"],
};

export function ProductVisual({
  categorySlug,
  categoryName,
  image,
  priority = false,
}: {
  categorySlug: string;
  categoryName: string;
  image?: ProductImage | null;
  priority?: boolean;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const canShowImage = Boolean(image && failedImageUrl !== image.url);
  const [from, to] = paletteByCategory[categorySlug] ?? [
    "#dff1ed",
    "#b6ddd6",
  ];

  return (
    <div
      role={canShowImage ? undefined : "img"}
      aria-label={
        canShowImage
          ? undefined
          : `نمایش نمادین محصول در دسته ${categoryName}`
      }
      className="product-visual relative aspect-[4/3] w-full overflow-hidden"
      style={
        {
          "--product-from": from,
          "--product-to": to,
          contentVisibility: priority ? "visible" : "auto",
        } as React.CSSProperties
      }
    >
      <div className="product-bottle" />
      {image && canShowImage && (
        // Product images are catalog evidence from explicitly stored sources.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.url}
          alt={image.altText || categoryName}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedImageUrl(image.url)}
          className="absolute inset-0 size-full bg-white object-contain p-4"
        />
      )}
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
  showCartAction = true,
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
        image={product.images?.[0]}
        priority={featured}
      />
      <div className="flex min-h-60 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[var(--brand-700)]">
            {product.brand.name}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-100)] px-2.5 py-1 text-[0.62rem] font-bold text-[var(--sage-700)]">
            <CheckIcon className="size-3" />
            {availabilityLabel(product.availability)}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-8 text-[var(--ink)]">
          <Link
            href={`/hair-products/item/${product.slug}`}
            className="transition hover:text-[var(--brand-700)]"
          >
            {product.name}
          </Link>
        </h3>
        {product.sizeValue && product.sizeUnit && (
          <p className="mt-1 text-[0.65rem] font-bold text-[var(--brand-700)]">
            {sizeFormatter.format(Number(product.sizeValue))}{" "}
            {sizeUnitLabel(product.sizeUnit)}
          </p>
        )}
        {product.shortDescription && (
          <p className="mt-2 line-clamp-2 text-xs leading-6 text-[var(--muted)]">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.62rem] text-[var(--muted)]">
              {product.priceConfidence !== "VERIFIED"
                ? "قیمت تقریبی بازار"
                : "قیمت بررسی‌شده"}
            </p>
            {product.priceCheckedAt && (
              <p className="mt-0.5 text-[0.55rem] text-[var(--muted)]">
                بررسی {formatCheckedDate(product.priceCheckedAt)}
              </p>
            )}
            <p className="mt-1 text-base font-black text-[var(--ink)]">
              <bdi className="persian-numeral">
                {priceFormatter.format(product.price)}
              </bdi>{" "}
              <span className="text-xs font-medium">تومان</span>
            </p>
          </div>
          <div className="flex shrink-0 items-start gap-2">
            {showCartAction && (
              <AddToCartButton
                productId={product.id}
                compact
                disabled={
                  product.requiresProfessionalReview ||
                  (product.availability !== "IN_STOCK" &&
                    product.availability !== "LIMITED")
                }
              />
            )}
            {showAssessmentAction && (
              <Link
                href={`/hair-products/item/${product.slug}`}
                aria-label={`مشاهده مشخصات ${product.name}`}
                className="grid size-11 place-items-center rounded-full border border-[var(--border)] text-[var(--brand-700)] transition group-hover:border-[var(--brand-700)] group-hover:bg-[var(--brand-700)] group-hover:text-white"
              >
                <ArrowLeftIcon className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function formatCheckedDate(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "نامشخص" : dateFormatter.format(date);
}

function availabilityLabel(
  availability: ProductCardProps["product"]["availability"],
) {
  switch (availability) {
    case "IN_STOCK":
      return "موجود";
    case "LIMITED":
      return "موجودی محدود";
    case "OUT_OF_STOCK":
      return "ناموجود";
    default:
      return "استعلام موجودی";
  }
}

function sizeUnitLabel(
  unit: NonNullable<ProductCardProps["product"]["sizeUnit"]>,
) {
  switch (unit) {
    case "ML":
      return "میلی‌لیتر";
    case "GRAM":
      return "گرم";
    case "COUNT":
      return "عدد";
  }
}
