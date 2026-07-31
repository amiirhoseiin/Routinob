import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ArrowLeftIcon, CheckIcon, ShieldCheckIcon } from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import { getStorefrontProductBySlug } from "@/features/hair-assessment/product-repository";
import type { ProductClaim } from "@/features/hair-products/catalog-types";

type PageProps = {
  params: Promise<{ productSlug: string }>;
};

const numberFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 2,
});
const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

const claimLabels: Record<ProductClaim, string> = {
  SULFATE_FREE: "فاقد سولفات",
  PARABEN_FREE: "فاقد پارابن",
  SILICONE_FREE: "فاقد سیلیکون",
  SALT_FREE: "فاقد نمک",
  FRAGRANCE_FREE: "فاقد اسانس",
  LEAVE_IN: "بدون آبکشی",
  HEAT_PROTECTION: "محافظ حرارت",
  KERATIN_SAFE: "مناسب موی کراتینه",
};

const hairTypeLabels = {
  STRAIGHT: "صاف",
  WAVY: "موج‌دار",
  CURLY: "فر",
} as const;

const scalpTypeLabels = {
  DRY: "خشک",
  NORMAL: "معمولی",
  OILY: "چرب",
} as const;

const concernLabels = {
  FRIZZ: "کنترل وز",
  DRYNESS: "خشکی",
  DANDRUFF: "شوره",
  HAIR_LOSS: "ریزش مو",
  DAMAGE: "آسیب و شکنندگی",
} as const;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { productSlug } = await params;
  const product = await getStorefrontProductBySlug(productSlug);

  return {
    title: product?.name ?? "محصول مراقبت مو",
    description: product?.shortDescription ?? undefined,
  };
}

export default async function HairProductDetailPage({ params }: PageProps) {
  const { productSlug } = await params;
  const product = await getStorefrontProductBySlug(productSlug);

  if (!product) notFound();

  const priceRange =
    product.marketPriceMin && product.marketPriceMax
      ? `${numberFormatter.format(Number(product.marketPriceMin))} تا ${numberFormatter.format(Number(product.marketPriceMax))}`
      : null;

  return (
    <main id="main-content" className="flex-1">
      <div className="store-container px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="مسیر محصول" className="text-xs text-[var(--muted)]">
          <Link href="/hair-products" className="hover:text-[var(--brand-700)]">
            محصولات مو
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <Link
            href={`/hair-products/${product.category.slug}`}
            className="hover:text-[var(--brand-700)]"
          >
            {product.category.name}
          </Link>
        </nav>

        <section className="mt-6 grid gap-8 lg:grid-cols-[minmax(20rem,0.82fr)_minmax(0,1.18fr)] lg:items-start">
          <div className="overflow-hidden rounded-[2rem] border border-[var(--border)] bg-white shadow-[0_18px_50px_rgba(55,37,43,0.07)]">
            <ProductVisual
              categorySlug={product.category.slug}
              categoryName={product.category.name}
              image={product.images[0]}
              priority
            />
            {product.images[0]?.sourcePageUrl && (
              <p className="border-t border-[var(--border-soft)] px-5 py-3 text-[0.58rem] leading-5 text-[var(--muted)]">
                منبع تصویر:{" "}
                <a
                  href={product.images[0].sourcePageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[var(--brand-700)]"
                >
                  {product.images[0].sourceName ?? "صفحه مرجع محصول"}
                </a>
              </p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--brand-100)] px-3 py-1.5 text-[0.65rem] font-black text-[var(--brand-800)]">
                {product.brand.name}
              </span>
              <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-[0.65rem] font-bold text-[var(--muted)]">
                {product.category.name}
              </span>
              <AvailabilityBadge availability={product.availability} />
            </div>

            <h1 className="mt-5 text-3xl font-black leading-[1.55] text-[var(--ink)] sm:text-4xl">
              {product.name}
            </h1>
            {product.englishName && (
              <p className="mt-1 text-xs text-[var(--muted)]" dir="ltr">
                {product.englishName}
              </p>
            )}
            {product.shortDescription && (
              <p className="mt-5 max-w-3xl text-sm leading-8 text-[var(--muted)]">
                {product.shortDescription}
              </p>
            )}
            {product.requiresProfessionalReview && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-amber-800" />
                <p className="text-xs leading-7 text-amber-950">
                  این محصول وارد پیشنهاد خودکار نمی‌شود و پیش از مصرف به بررسی
                  پزشک یا متخصص نیاز دارد.
                  {product.professionalReviewNote
                    ? ` ${product.professionalReviewNote}`
                    : ""}
                </p>
              </div>
            )}

            <div className="mt-7 grid gap-4 rounded-[1.6rem] border border-[var(--border)] bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <p className="text-[0.65rem] font-bold text-[var(--muted)]">
                  {product.priceConfidence === "VERIFIED"
                    ? "آخرین قیمت بررسی‌شده"
                    : "قیمت تقریبی ثبت‌شده"}
                </p>
                <p className="mt-1 text-2xl font-black text-[var(--ink)]">
                  <bdi>{numberFormatter.format(Number(product.price))}</bdi>{" "}
                  <span className="text-sm font-medium">تومان</span>
                </p>
                {priceRange && (
                  <p className="mt-2 text-[0.62rem] text-[var(--muted)]">
                    بازه مشاهده‌شده بازار: {priceRange} تومان
                  </p>
                )}
                <p className="mt-1 text-[0.6rem] text-[var(--muted)]">
                  {getPriceAgeLabel(product.priceCheckedAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <AddToCartButton
                  productId={product.id}
                  disabled={
                    product.requiresProfessionalReview ||
                    (product.availability !== "IN_STOCK" &&
                      product.availability !== "LIMITED")
                  }
                />
                {product.priceSourceUrl && (
                  <a
                    href={product.priceSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 text-xs font-black text-[var(--brand-700)]"
                  >
                    مشاهده منبع قیمت
                  </a>
                )}
                {product.purchaseUrl && (
                  <a
                    href={product.purchaseUrl}
                    target="_blank"
                    rel="noreferrer sponsored"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-xs font-black text-white"
                  >
                    بررسی موجودی فروشنده
                    <ArrowLeftIcon className="size-4" />
                  </a>
                )}
              </div>
            </div>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <Fact
                label="حجم یا وزن"
                value={formatSize(product.sizeValue, product.sizeUnit)}
              />
              <Fact
                label="حداقل سن ثبت‌شده"
                value={
                  product.minimumAge
                    ? `${numberFormatter.format(product.minimumAge)} سال`
                    : "محدودیت مشخصی ثبت نشده"
                }
              />
            </dl>

            <Link
              href="/hair-assessment"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--brand-950)] px-6 text-sm font-black text-white"
            >
              آیا برای من مناسب است؟
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <InfoPanel title="مناسب برای چه کسی است؟">
            <BadgeGroup
              title="نوع مو"
              values={product.suitableHairTypes.map(
                (value) => hairTypeLabels[value],
              )}
            />
            {product.applicationArea !== "LENGTHS" && (
              <BadgeGroup
                title="پوست سر"
                values={product.suitableScalpTypes.map(
                  (value) => scalpTypeLabels[value],
                )}
              />
            )}
            <BadgeGroup
              title="دغدغه‌های پوشش‌داده‌شده"
              values={product.supportedConcerns.map(
                (value) => concernLabels[value],
              )}
            />
            {product.claims.length > 0 && (
              <BadgeGroup
                title="ویژگی‌های تأییدشده"
                values={product.claims.map((claim) => claimLabels[claim])}
              />
            )}
          </InfoPanel>

          <InfoPanel title="مزایا و ترکیبات شاخص">
            {product.benefits.length > 0 && (
              <ul className="space-y-2">
                {product.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2 text-xs leading-6 text-[var(--ink)]"
                  >
                    <CheckIcon className="mt-1 size-3.5 shrink-0 text-[var(--sage-700)]" />
                    {benefit}
                  </li>
                ))}
              </ul>
            )}
            {product.keyIngredients.length > 0 && (
              <BadgeGroup title="ترکیبات شاخص" values={product.keyIngredients} />
            )}
          </InfoPanel>

          <InfoPanel title="روش مصرف">
            <p className="text-xs leading-7 text-[var(--ink)]">
              {product.usageInstructions ??
                "روش مصرف اختصاصی این محصول هنوز در منبع کاتالوگ ثبت نشده است."}
            </p>
          </InfoPanel>

          <InfoPanel title="احتیاط و شفافیت داده">
            <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4">
              <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-amber-800" />
              <p className="text-xs leading-7 text-amber-950">
                {product.warnings ??
                  "فقط برای مصرف خارجی است. در صورت تحریک، مصرف را قطع کنید. داده‌های کاتالوگ جایگزین نظر پزشک یا بررسی حساسیت ترکیبات نیست."}
              </p>
            </div>
            {product.sourceUrl && (
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex text-xs font-black text-[var(--brand-700)] underline underline-offset-4"
              >
                منبع ویژگی‌های محصول
              </a>
            )}
          </InfoPanel>
        </section>

        {product.description && (
          <section className="mt-6 rounded-[1.6rem] border border-[var(--border)] bg-white p-6">
            <h2 className="text-lg font-black text-[var(--ink)]">
              توضیحات کامل محصول
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-8 text-[var(--muted)]">
              {product.description}
            </p>
            {product.fullIngredients && (
              <>
                <h3 className="mt-6 text-sm font-black text-[var(--ink)]">
                  فهرست ترکیبات درج‌شده در منبع
                </h3>
                <p
                  className="mt-2 text-xs leading-7 text-[var(--muted)]"
                  dir="auto"
                >
                  {product.fullIngredients}
                </p>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-[1.6rem] border border-[var(--border)] bg-white p-6 shadow-[0_12px_36px_rgba(55,37,43,0.04)]">
      <h2 className="text-lg font-black text-[var(--ink)]">{title}</h2>
      <div className="mt-4 space-y-5">{children}</div>
    </article>
  );
}

function BadgeGroup({ title, values }: { title: string; values: string[] }) {
  return (
    <div>
      <h3 className="text-[0.65rem] font-black text-[var(--muted)]">{title}</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((value) => (
          <span
            key={value}
            className="rounded-full bg-[var(--brand-50)] px-3 py-1.5 text-[0.65rem] font-bold text-[var(--brand-800)]"
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--surface-soft)] p-4">
      <dt className="text-[0.62rem] font-bold text-[var(--muted)]">{label}</dt>
      <dd className="mt-1 text-xs font-black text-[var(--ink)]">{value}</dd>
    </div>
  );
}

function AvailabilityBadge({
  availability,
}: {
  availability: "IN_STOCK" | "LIMITED" | "OUT_OF_STOCK" | "UNKNOWN";
}) {
  const label = {
    IN_STOCK: "موجود",
    LIMITED: "موجودی محدود",
    OUT_OF_STOCK: "ناموجود در منبع",
    UNKNOWN: "نیازمند استعلام",
  }[availability];

  return (
    <span className="rounded-full bg-[var(--sage-100)] px-3 py-1.5 text-[0.65rem] font-bold text-[var(--sage-700)]">
      {label}
    </span>
  );
}

function formatSize(
  value: { toString(): string } | null,
  unit: "ML" | "GRAM" | "COUNT" | null,
) {
  if (!value || !unit) return "در منبع ثبت نشده";
  const label = { ML: "میلی‌لیتر", GRAM: "گرم", COUNT: "عدد" }[unit];
  return `${numberFormatter.format(Number(value))} ${label}`;
}

function getPriceAgeLabel(value: Date | null) {
  if (!value) return "تاریخ بررسی قیمت ثبت نشده؛ پیش از خرید استعلام کنید.";
  const ageInDays = Math.max(
    0,
    Math.floor((Date.now() - value.getTime()) / 86_400_000),
  );

  if (ageInDays <= 7) {
    return `قیمت در ${dateFormatter.format(value)} بررسی شده است.`;
  }
  if (ageInDays <= 30) {
    return `آخرین قیمت ثبت‌شده مربوط به ${dateFormatter.format(value)} است؛ موجودی را استعلام کنید.`;
  }
  return `قیمت مربوط به ${dateFormatter.format(value)} است و نیاز به استعلام مجدد دارد.`;
}
