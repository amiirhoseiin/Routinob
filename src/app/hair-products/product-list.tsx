"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ChevronDownIcon,
  SparklesIcon,
} from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import {
  HAIR_TYPES,
  PRIMARY_CONCERNS,
  SCALP_TYPES,
  type HairType,
  type PrimaryConcern,
  type ScalpType,
} from "@/features/hair-assessment/types";
import { HAIR_PRODUCT_CATEGORIES } from "@/features/hair-products/categories";
import {
  filterHairProducts,
  type StorefrontHairProduct,
} from "@/features/hair-products/product-filters";
import {
  PRODUCT_CLAIMS,
  type ProductClaim,
} from "@/features/hair-products/catalog-types";
import { HAIR_RECOMMENDATION_INVITATION } from "@/features/storefront/departments";

type FilterOption<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

const hairTypeLabels: Record<HairType, string> = {
  STRAIGHT: "موی صاف",
  WAVY: "موی موج‌دار",
  CURLY: "موی فر",
};

const scalpTypeLabels: Record<ScalpType, string> = {
  DRY: "پوست سر خشک",
  NORMAL: "پوست سر معمولی",
  OILY: "پوست سر چرب",
};

const concernLabels: Record<PrimaryConcern, string> = {
  FRIZZ: "کنترل وز",
  DRYNESS: "خشکی مو",
  DANDRUFF: "شوره",
  HAIR_LOSS: "ریزش مو",
  DAMAGE: "آسیب و شکنندگی",
};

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

const numberFormatter = new Intl.NumberFormat("fa-IR");
const persianCollator = new Intl.Collator("fa");

export function HairProductList({
  products,
  activeCategory,
}: {
  products: StorefrontHairProduct[];
  activeCategory?: string;
}) {
  const prices = products.map((product) => product.price);
  const catalogMinimumPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const catalogMaximumPrice = prices.length > 0 ? Math.max(...prices) : 0;

  const categoryOptions = useMemo(
    () =>
      uniqueOptions([
        ...HAIR_PRODUCT_CATEGORIES.map((category) => ({
          value: category.slug,
          label: category.name,
          count: products.filter(
            (product) => product.category.slug === category.slug,
          ).length,
        })),
        ...products.map((product) => ({
          value: product.category.slug,
          label: product.category.name,
          count: products.filter(
            (item) => item.category.slug === product.category.slug,
          ).length,
        })),
      ]),
    [products],
  );

  const brandOptions = useMemo(
    () =>
      uniqueOptions(
        products.map((product) => ({
          value: product.brand.slug,
          label: product.brand.name,
          count: products.filter(
            (item) => item.brand.slug === product.brand.slug,
          ).length,
        })),
      ),
    [products],
  );

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    activeCategory ? [activeCategory] : [],
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedHairTypes, setSelectedHairTypes] = useState<HairType[]>([]);
  const [selectedScalpTypes, setSelectedScalpTypes] = useState<ScalpType[]>([]);
  const [selectedConcerns, setSelectedConcerns] = useState<PrimaryConcern[]>([]);
  const [selectedClaims, setSelectedClaims] = useState<ProductClaim[]>([]);
  const [query, setQuery] = useState("");
  const [minimumPrice, setMinimumPrice] = useState(catalogMinimumPrice);
  const [maximumPrice, setMaximumPrice] = useState(catalogMaximumPrice);
  const [colorSafeOnly, setColorSafeOnly] = useState(false);
  const [withoutStrongFragrance, setWithoutStrongFragrance] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<
    "catalog" | "price-ascending" | "price-descending"
  >("catalog");

  const matchedProducts = filterHairProducts(products, {
    query,
    categorySlugs: selectedCategories,
    brandSlugs: selectedBrands,
    hairTypes: selectedHairTypes,
    scalpTypes: selectedScalpTypes,
    concerns: selectedConcerns,
    minimumPrice,
    maximumPrice,
    colorSafeOnly,
    withoutStrongFragrance,
    claims: selectedClaims,
    availableOnly,
  });
  const filteredProducts = [...matchedProducts].sort((first, second) => {
    if (sortOrder === "price-ascending") return first.price - second.price;
    if (sortOrder === "price-descending") return second.price - first.price;
    return 0;
  });

  const selectedCategoryName =
    selectedCategories.length === 1
      ? categoryOptions.find(
          (category) => category.value === selectedCategories[0],
        )?.label
      : undefined;

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    selectedHairTypes.length +
    selectedScalpTypes.length +
    selectedConcerns.length +
    selectedClaims.length +
    Number(query.trim().length > 0) +
    Number(colorSafeOnly) +
    Number(withoutStrongFragrance) +
    Number(availableOnly) +
    Number(
      minimumPrice !== catalogMinimumPrice ||
        maximumPrice !== catalogMaximumPrice,
    );

  function resetFilters() {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedHairTypes([]);
    setSelectedScalpTypes([]);
    setSelectedConcerns([]);
    setSelectedClaims([]);
    setQuery("");
    setMinimumPrice(catalogMinimumPrice);
    setMaximumPrice(catalogMaximumPrice);
    setColorSafeOnly(false);
    setWithoutStrongFragrance(false);
    setAvailableOnly(false);
  }

  return (
    <main id="main-content" className="flex-1">
      <section className="border-b border-[var(--border)] bg-[var(--brand-50)]">
        <div className="store-container grid items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,0.62fr)] lg:px-8">
          <div>
            <p className="text-xs font-bold text-[var(--brand-700)]">
              فروشگاه مراقبت از مو
            </p>
            <h1 className="mt-3 text-3xl font-black text-[var(--ink)] sm:text-4xl">
              {selectedCategoryName ?? "همه محصولات مو"}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              محصولات را بدون پرسشنامه و فقط بر اساس ویژگی‌های ثبت‌شده در
              کاتالوگ دسته‌بندی و فیلتر کنید.
            </p>
          </div>

          <aside
            aria-labelledby="hair-recommendation-invitation"
            className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/10 bg-[var(--brand-950)] p-5 text-white shadow-[0_22px_55px_rgba(10,48,46,0.18)] sm:p-6"
          >
            <div
              aria-hidden="true"
              className="absolute -left-14 -top-16 -z-10 size-48 rounded-full bg-[var(--brand-500)]/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 right-1/3 -z-10 size-40 rounded-full bg-[var(--blush-300)]/15 blur-3xl"
            />

            <p className="inline-flex items-center gap-1.5 text-[0.65rem] font-black text-[var(--brand-200)]">
              <SparklesIcon className="size-4" />
              {HAIR_RECOMMENDATION_INVITATION.eyebrow}
            </p>
            <h2
              id="hair-recommendation-invitation"
              className="mt-3 text-xl font-black leading-9 text-balance"
            >
              {HAIR_RECOMMENDATION_INVITATION.title}
            </h2>
            <p className="mt-2 text-xs leading-6 text-white/65">
              {HAIR_RECOMMENDATION_INVITATION.description}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={HAIR_RECOMMENDATION_INVITATION.href}
                className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-4 text-xs font-black text-[var(--brand-950)] transition hover:bg-[var(--brand-100)]"
              >
                {HAIR_RECOMMENDATION_INVITATION.actionLabel}
                <ArrowLeftIcon className="size-3.5" />
              </Link>
              <span className="text-[0.58rem] text-white/45">
                {HAIR_RECOMMENDATION_INVITATION.meta}
              </span>
            </div>
          </aside>
        </div>
      </section>

      <section className="store-container px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <aside
            aria-label="فیلتر دستی محصولات مو"
            className="rounded-[1.5rem] border border-[var(--border)] bg-white shadow-[0_12px_36px_rgba(55,37,43,0.05)] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-soft)] px-5 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-[var(--ink)]">
                    فیلتر محصولات
                  </h2>
                  {activeFilterCount > 0 && (
                    <span className="grid min-w-6 place-items-center rounded-full bg-[var(--brand-700)] px-1.5 py-0.5 text-[0.62rem] font-black text-white">
                      {numberFormatter.format(activeFilterCount)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[0.65rem] leading-5 text-[var(--muted)]">
                  چند گزینه را هم‌زمان تیک بزنید.
                </p>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="shrink-0 text-[0.65rem] font-black text-[var(--brand-700)] underline decoration-[var(--brand-300)] underline-offset-4"
                >
                  پاک کردن
                </button>
              )}
            </div>

            <FilterSection title="نوع محصول" defaultOpen>
              <CheckboxFilter
                name="category"
                options={categoryOptions}
                selectedValues={selectedCategories}
                onToggle={(value) =>
                  setSelectedCategories((current) =>
                    toggleValue(current, value),
                  )
                }
              />
            </FilterSection>

            <FilterSection title="محدوده قیمت" defaultOpen>
              <div className="grid grid-cols-2 gap-2">
                <PriceInput
                  id="minimum-price"
                  label="از"
                  value={minimumPrice}
                  minimum={0}
                  maximum={maximumPrice}
                  onChange={(value) =>
                    setMinimumPrice(
                      Math.min(Math.max(0, value), maximumPrice),
                    )
                  }
                />
                <PriceInput
                  id="maximum-price"
                  label="تا"
                  value={maximumPrice}
                  minimum={minimumPrice}
                  maximum={catalogMaximumPrice}
                  onChange={(value) =>
                    setMaximumPrice(
                      Math.max(
                        minimumPrice,
                        Math.min(value, catalogMaximumPrice),
                      ),
                    )
                  }
                />
              </div>
              <p className="mt-3 text-[0.62rem] leading-5 text-[var(--muted)]">
                قیمت کاتالوگ:{" "}
                <bdi className="persian-numeral">
                  {numberFormatter.format(catalogMinimumPrice)}
                </bdi>{" "}
                تا{" "}
                <bdi className="persian-numeral">
                  {numberFormatter.format(catalogMaximumPrice)}
                </bdi>{" "}
                تومان
              </p>
            </FilterSection>

            <FilterSection title="برند">
              <CheckboxFilter
                name="brand"
                options={brandOptions}
                selectedValues={selectedBrands}
                onToggle={(value) =>
                  setSelectedBrands((current) => toggleValue(current, value))
                }
              />
            </FilterSection>

            <FilterSection title="نوع مو">
              <CheckboxFilter
                name="hair-type"
                options={HAIR_TYPES.map((hairType) => ({
                  value: hairType,
                  label: hairTypeLabels[hairType],
                }))}
                selectedValues={selectedHairTypes}
                onToggle={(value) =>
                  setSelectedHairTypes((current) =>
                    toggleValue(current, value),
                  )
                }
              />
            </FilterSection>

            <FilterSection title="نوع پوست سر">
              <CheckboxFilter
                name="scalp-type"
                options={SCALP_TYPES.map((scalpType) => ({
                  value: scalpType,
                  label: scalpTypeLabels[scalpType],
                }))}
                selectedValues={selectedScalpTypes}
                onToggle={(value) =>
                  setSelectedScalpTypes((current) =>
                    toggleValue(current, value),
                  )
                }
              />
            </FilterSection>

            <FilterSection title="نیاز و دغدغه مو">
              <CheckboxFilter
                name="concern"
                options={PRIMARY_CONCERNS.map((concern) => ({
                  value: concern,
                  label: concernLabels[concern],
                }))}
                selectedValues={selectedConcerns}
                onToggle={(value) =>
                  setSelectedConcerns((current) =>
                    toggleValue(current, value),
                  )
                }
              />
            </FilterSection>

            <FilterSection title="ویژگی‌های محصول" defaultOpen>
              <div className="space-y-1">
                <BooleanFilter
                  id="available-only"
                  label="فقط محصولات موجود"
                  checked={availableOnly}
                  onChange={setAvailableOnly}
                />
                <BooleanFilter
                  id="color-safe-only"
                  label="فقط مناسب موی رنگ‌شده"
                  checked={colorSafeOnly}
                  onChange={setColorSafeOnly}
                />
                <BooleanFilter
                  id="without-strong-fragrance"
                  label="بدون رایحه قوی"
                  checked={withoutStrongFragrance}
                  onChange={setWithoutStrongFragrance}
                />
              </div>
              <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
                <CheckboxFilter
                  name="claim"
                  options={PRODUCT_CLAIMS.map((claim) => ({
                    value: claim,
                    label: claimLabels[claim],
                    count: products.filter((product) =>
                      product.claims.includes(claim),
                    ).length,
                  }))}
                  selectedValues={selectedClaims}
                  onToggle={(value) =>
                    setSelectedClaims((current) =>
                      toggleValue(current, value),
                    )
                  }
                />
              </div>
            </FilterSection>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 grid gap-3 rounded-[1.4rem] border border-[var(--border)] bg-white p-4 shadow-[0_10px_30px_rgba(55,37,43,0.04)] sm:grid-cols-[minmax(0,1fr)_12rem]">
              <label htmlFor="catalog-search" className="block">
                <span className="sr-only">جست‌وجو در محصولات مو</span>
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="نام محصول، برند، دغدغه یا ترکیب؛ مثلاً ضد شوره بدون سولفات"
                  className="min-h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--brand-500)] focus:ring-2 focus:ring-[var(--brand-100)]"
                  dir="auto"
                />
              </label>
              <label htmlFor="catalog-sort" className="block">
                <span className="sr-only">مرتب‌سازی محصولات</span>
                <select
                  id="catalog-sort"
                  value={sortOrder}
                  onChange={(event) =>
                    setSortOrder(
                      event.target.value as
                        | "catalog"
                        | "price-ascending"
                        | "price-descending",
                    )
                  }
                  className="min-h-12 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-xs font-bold text-[var(--ink)] outline-none focus:border-[var(--brand-500)]"
                >
                  <option value="catalog">ترتیب کاتالوگ</option>
                  <option value="price-ascending">کمترین قیمت</option>
                  <option value="price-descending">بیشترین قیمت</option>
                </select>
              </label>
            </div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div aria-live="polite">
                <p className="text-sm font-black text-[var(--ink)]">
                  {numberFormatter.format(filteredProducts.length)} محصول
                </p>
                <p className="mt-1 text-[0.65rem] text-[var(--muted)]">
                  نتیجه بر اساس فیلترهای انتخابی شما
                </p>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-10 items-center rounded-full border border-[var(--border)] bg-white px-4 text-[0.68rem] font-black text-[var(--brand-700)] transition hover:border-[var(--brand-300)]"
                >
                  نمایش همه محصولات
                </button>
              )}
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    showAssessmentAction={false}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[var(--border)] bg-white px-6 py-16 text-center">
                <h2 className="text-lg font-black text-[var(--ink)]">
                  محصولی با این ترکیب فیلتر پیدا نشد
                </h2>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                  یک یا چند فیلتر را بردارید تا محصولات بیشتری نمایش داده شود.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[var(--brand-700)] px-5 text-xs font-black text-white"
                >
                  پاک کردن همه فیلترها
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function FilterSection({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <details
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group border-b border-[var(--border-soft)] last:border-b-0"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-xs font-black text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDownIcon className="size-4 text-[var(--muted)] transition group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

function CheckboxFilter<T extends string>({
  name,
  options,
  selectedValues,
  onToggle,
}: {
  name: string;
  options: FilterOption<T>[];
  selectedValues: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="space-y-1">
      {options.map((option) => {
        const id = `filter-${name}-${option.value}`;

        return (
          <label
            key={option.value}
            htmlFor={id}
            className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-[0.7rem] text-[var(--muted)] transition hover:bg-[var(--brand-50)] hover:text-[var(--ink)]"
          >
            <input
              id={id}
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="size-4 shrink-0 accent-[var(--brand-700)]"
            />
            <span>{option.label}</span>
            {option.count !== undefined && (
              <span className="me-auto text-[0.6rem] text-[var(--muted)]">
                {numberFormatter.format(option.count)}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

function BooleanFilter({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-[0.7rem] text-[var(--muted)] transition hover:bg-[var(--brand-50)] hover:text-[var(--ink)]"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-[var(--brand-700)]"
      />
      {label}
    </label>
  );
}

function PriceInput({
  id,
  label,
  value,
  minimum,
  maximum,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  minimum: number;
  maximum: number;
  onChange: (value: number) => void;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-[0.62rem] font-bold text-[var(--muted)]">
        {label} (تومان)
      </span>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={minimum}
        max={maximum}
        step={10_000}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-2 text-left text-[0.68rem] font-bold text-[var(--ink)]"
        dir="ltr"
      />
    </label>
  );
}

function toggleValue<T>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

function uniqueOptions<T extends string>(options: FilterOption<T>[]) {
  return Array.from(
    new Map(options.map((option) => [option.value, option])).values(),
  ).sort((first, second) => persianCollator.compare(first.label, second.label));
}
