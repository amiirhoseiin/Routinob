"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  CheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
  WalletIcon,
} from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import type { HairRoutineStep } from "@/features/hair-assessment/routine-builder";
import { buildRoutineUsagePlans } from "@/features/hair-assessment/routine-usage";
import type { RecommendationWarning } from "@/features/hair-assessment/types";
import {
  saveRecommendedHairRoutine,
  type RoutineSelectionActionState,
} from "./routine-actions";

export type RoutineSelectorItem = {
  step: HairRoutineStep;
  position: number;
  title: string;
  role: string;
  frequency: string;
  isRequired: boolean;
  isSelected: boolean;
  explanation: string;
  warnings: RecommendationWarning[];
  usageInstructions: string | null;
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    purchaseUrl: string | null;
    brand: { name: string };
    category: { name: string; slug: string };
    image: { url: string; altText: string | null } | null;
  };
};

const initialState: RoutineSelectionActionState = { message: "" };
const priceFormatter = new Intl.NumberFormat("fa-IR");
const warningLabels: Record<RecommendationWarning, string> = {
  INGREDIENT_REVIEW_REQUIRED: "ترکیبات این مرحله پیش از خرید بررسی شود.",
  COLOR_SAFETY_UNVERIFIED: "سازگاری با موی رنگ‌شده تأیید نشده است.",
  FRAGRANCE_UNVERIFIED: "شدت رایحه تأیید نشده است.",
};

export function RoutineSelector({
  assessmentId,
  items,
  totalPrice,
  requiredItemsPrice,
  isSaved,
}: {
  assessmentId: string;
  items: RoutineSelectorItem[];
  totalPrice: number;
  requiredItemsPrice: number;
  isSaved: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveRecommendedHairRoutine,
    initialState,
  );
  const [selectedIds, setSelectedIds] = useState(
    () =>
      new Set(items.filter((item) => item.isSelected).map((item) => item.product.id)),
  );
  const selectedTotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          selectedIds.has(item.product.id) ? total + item.product.price : total,
        0,
      ),
    [items, selectedIds],
  );
  const usagePlans = useMemo(
    () => buildRoutineUsagePlans(items, selectedIds),
    [items, selectedIds],
  );

  function toggleProduct(productId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  }

  return (
    <section aria-labelledby="recommended-routine" className="mt-6">
      <div className="overflow-hidden rounded-[2rem] border border-[var(--brand-200)] bg-white shadow-[0_20px_60px_rgba(55,37,43,0.08)]">
        <div className="bg-[linear-gradient(135deg,var(--brand-950),var(--brand-800))] px-6 py-8 text-white sm:px-9">
          <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-xs font-black text-[var(--blush-300)]">
                <SparklesIcon className="size-4" />
                روتین پیشنهادی کامل
              </p>
              <h2
                id="recommended-routine"
                className="mt-3 scroll-mt-24 text-2xl font-black leading-10 sm:text-3xl"
              >
                این محصولات کنار هم روتین شما را می‌سازند
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-8 text-white/70">
                مراحل پایه و تکمیلی بر اساس امتیاز محصولات چیده شده‌اند. هر
                محصولی را که می‌خواهید انتخاب کنید؛ مجموع انتخاب شما همان لحظه
                محاسبه و با ذخیره روتین نگهداری می‌شود.
              </p>
            </div>
            <div className="grid min-w-64 gap-2 rounded-2xl bg-white/10 p-4 backdrop-blur">
              <CostRow label="هزینه کل روتین" value={totalPrice} />
              <CostRow label="حداقل مراحل پایه" value={requiredItemsPrice} />
              <div className="mt-1 border-t border-white/15 pt-3">
                <CostRow label="مجموع انتخاب شما" value={selectedTotal} strong />
              </div>
            </div>
          </div>
        </div>

        <form
          action={formAction}
          className="flex flex-col p-5 sm:p-7 lg:p-9"
        >
          <input type="hidden" name="assessmentId" value={assessmentId} />
          <section
            aria-labelledby="routine-usage-order"
            aria-live="polite"
            className="order-2 mt-7 rounded-[1.5rem] border border-[var(--sage-100)] bg-[var(--sage-100)]/45 p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[var(--sage-700)] shadow-sm">
                <CheckIcon className="size-5" />
              </span>
              <div>
                <p className="text-[0.65rem] font-black text-[var(--sage-700)]">
                  راهنمای ترکیب محصولات
                </p>
                <h3
                  id="routine-usage-order"
                  className="mt-1 text-lg font-black leading-8 text-[var(--ink)]"
                >
                  این محصولات را با چه ترتیبی استفاده کنم؟
                </h3>
                <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                  راهنما با انتخاب یا حذف هر محصول به‌روز می‌شود. دستور درج‌شده
                  روی بسته‌بندی محصول در اولویت است.
                </p>
              </div>
            </div>

            {usagePlans.length > 0 ? (
              <div
                className={`mt-5 grid gap-4 ${usagePlans.length > 1 ? "lg:grid-cols-2" : ""}`}
              >
                {usagePlans.map((plan) => (
                  <article
                    key={plan.id}
                    className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-black text-[var(--ink)]">
                          {plan.title}
                        </h4>
                        <p className="mt-1 text-[0.65rem] leading-5 text-[var(--muted)]">
                          {plan.frequency}
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--sage-100)] px-3 py-1 text-[0.6rem] font-black text-[var(--sage-700)]">
                        {priceFormatter.format(plan.steps.length)} مرحله
                      </span>
                    </div>

                    <ol className="mt-4 space-y-3">
                      {plan.steps.map((step) => (
                        <li
                          key={step.step}
                          className="grid grid-cols-[2rem_1fr] gap-3"
                        >
                          <span className="grid size-8 place-items-center rounded-full bg-[var(--brand-950)] text-xs font-black text-white">
                            {priceFormatter.format(step.order)}
                          </span>
                          <div className="pb-1">
                            <p className="text-xs font-black leading-6 text-[var(--brand-800)]">
                              {step.cue}: {step.productName}
                            </p>
                            <p className="mt-0.5 text-[0.68rem] leading-6 text-[var(--ink)]">
                              {step.instructions}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>

                    {plan.note && (
                      <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[0.65rem] font-bold leading-5 text-amber-950">
                        {plan.note}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-xs leading-6 text-[var(--muted)]">
                برای دیدن ترتیب استفاده، دست‌کم یک محصول را به روتین اضافه کنید.
              </p>
            )}
          </section>

          <ol className="order-1 space-y-5">
            {items.map((item) => {
              const selected = selectedIds.has(item.product.id);

              return (
                <li
                  key={item.step}
                  className={`overflow-hidden rounded-[1.5rem] border transition ${
                    selected
                      ? "border-[var(--brand-300)] bg-[var(--brand-50)]/35"
                      : "border-[var(--border)] bg-white opacity-70"
                  }`}
                >
                  <div className="grid sm:grid-cols-[12rem_1fr]">
                    <div className="relative">
                      <ProductVisual
                        categorySlug={item.product.category.slug}
                        categoryName={item.product.category.name}
                        image={item.product.image}
                      />
                      <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-[var(--brand-950)] text-xs font-black text-white">
                        {priceFormatter.format(item.position)}
                      </span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black text-[var(--brand-700)]">
                              {item.title}
                            </span>
                            <span className="rounded-full bg-white px-2.5 py-1 text-[0.58rem] font-bold text-[var(--muted)] shadow-sm">
                              {item.isRequired ? "مرحله پایه" : "مرحله تکمیلی"}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg font-black leading-8 text-[var(--ink)]">
                            {item.product.brand.name} · {item.product.name}
                          </h3>
                          <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                            {item.role} · {item.frequency}
                          </p>
                        </div>
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--brand-200)] bg-white px-4 text-xs font-black text-[var(--brand-800)]">
                          <input
                            type="checkbox"
                            name="selectedProductIds"
                            value={item.product.id}
                            checked={selected}
                            onChange={() => toggleProduct(item.product.id)}
                            className="size-4 accent-[var(--brand-700)]"
                          />
                          {selected ? "در روتین من" : "اضافه به روتین"}
                        </label>
                      </div>

                      <div className="mt-4 grid gap-3 lg:grid-cols-2">
                        <div className="rounded-2xl bg-white p-4 text-xs leading-6 text-[var(--ink)]">
                          <p className="flex items-center gap-1.5 font-black text-[var(--sage-700)]">
                            <CheckIcon className="size-4" />
                            چرا این محصول؟
                          </p>
                          <p className="mt-1">{item.explanation}</p>
                        </div>
                        <div className="rounded-2xl bg-white p-4 text-xs leading-6 text-[var(--ink)]">
                          <p className="font-black text-[var(--brand-700)]">
                            روش استفاده در روتین
                          </p>
                          <p className="mt-1">
                            {item.usageInstructions || item.frequency}
                          </p>
                        </div>
                      </div>

                      {item.warnings.length > 0 && (
                        <ul className="mt-3 space-y-1 text-[0.62rem] leading-5 text-amber-900">
                          {item.warnings.map((warning) => (
                            <li key={warning}>
                              • {warningLabels[warning]}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-base font-black text-[var(--ink)]">
                          {priceFormatter.format(item.product.price)}{" "}
                          <span className="text-[0.65rem] font-medium">تومان</span>
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <Link
                            href={`/hair-products/item/${item.product.slug}`}
                            className="inline-flex min-h-10 items-center gap-1 text-xs font-black text-[var(--brand-700)]"
                          >
                            جزئیات محصول
                            <ArrowLeftIcon className="size-3.5" />
                          </Link>
                          {item.product.purchaseUrl && (
                            <a
                              href={item.product.purchaseUrl}
                              target="_blank"
                              rel="noreferrer sponsored"
                              className="inline-flex min-h-10 items-center rounded-full border border-[var(--brand-200)] bg-white px-4 text-xs font-black text-[var(--brand-800)]"
                            >
                              بررسی خرید
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="order-3 mt-7 flex flex-col gap-4 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-soft)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[var(--brand-700)] shadow-sm">
                {isSaved || state.success ? (
                  <CheckIcon className="size-5" />
                ) : (
                  <ShieldCheckIcon className="size-5" />
                )}
              </span>
              <div>
                <p className="text-sm font-black text-[var(--ink)]">
                  {isSaved || state.success
                    ? "این روتین ذخیره شده است"
                    : "انتخاب‌ها را برای مراجعه بعدی ذخیره کنید"}
                </p>
                <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                  {state.message ||
                    `${priceFormatter.format(selectedIds.size)} محصول با مجموع ${priceFormatter.format(selectedTotal)} تومان انتخاب شده است.`}
                </p>
              </div>
            </div>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] disabled:cursor-wait disabled:opacity-60"
            >
              <WalletIcon className="size-4" />
              {pending ? "در حال ذخیره…" : "ذخیره روتین و هزینه"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function CostRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <span className={strong ? "text-sm font-black" : "text-xs text-white/70"}>
        {label}
      </span>
      <span className={strong ? "text-xl font-black" : "text-sm font-black"}>
        {priceFormatter.format(value)}{" "}
        <span className="text-[0.6rem] font-medium">تومان</span>
      </span>
    </div>
  );
}
