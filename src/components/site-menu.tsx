"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  SITE_PRIMARY_LINKS,
  STORE_DEPARTMENTS,
  type StoreDepartment,
} from "@/features/storefront/departments";
import { ArrowLeftIcon, ShieldCheckIcon, SparklesIcon } from "./icons";

const departments: readonly StoreDepartment[] = STORE_DEPARTMENTS;
const activeDepartmentCount = departments.filter(
  (department) => department.status === "active",
).length;
const numberFormatter = new Intl.NumberFormat("fa-IR");

export function SiteMenu() {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);
  const isOpen = isHovered || isPinnedOpen;

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsHovered(false);
        setIsPinnedOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsHovered(false);
        setIsPinnedOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function closeMenu() {
    setIsHovered(false);
    setIsPinnedOpen(false);
  }

  return (
    <div
      ref={containerRef}
      className="relative z-50 shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? "بستن منوی سایت" : "باز کردن منوی سایت"}
        aria-expanded={isOpen}
        aria-controls="site-navigation-menu"
        onClick={() => {
          if (isPinnedOpen) {
            setIsHovered(false);
            setIsPinnedOpen(false);
          } else {
            setIsPinnedOpen(true);
          }
        }}
        className={`group grid size-11 place-items-center rounded-full border shadow-[0_7px_22px_rgba(35,49,47,0.08)] transition duration-200 ${
          isOpen
            ? "border-[var(--brand-700)] bg-[var(--brand-700)] text-white"
            : "border-[var(--border)] bg-white text-[var(--brand-800)] hover:border-[var(--brand-300)] hover:bg-[var(--brand-50)]"
        }`}
      >
        <span aria-hidden="true" className="relative block h-4 w-5">
          <span
            className={`absolute right-0 h-0.5 rounded-full bg-current transition-all duration-200 ${
              isOpen ? "top-[0.45rem] w-5 rotate-45" : "top-0 w-5"
            }`}
          />
          <span
            className={`absolute right-0 top-[0.45rem] h-0.5 rounded-full bg-current transition-all duration-150 ${
              isOpen ? "w-0 opacity-0" : "w-3.5 opacity-100"
            }`}
          />
          <span
            className={`absolute right-0 h-0.5 rounded-full bg-current transition-all duration-200 ${
              isOpen ? "top-[0.45rem] w-5 -rotate-45" : "top-[0.9rem] w-5"
            }`}
          />
        </span>
      </button>

      <div
        id="site-navigation-menu"
        aria-hidden={!isOpen}
        className={`absolute right-0 top-full w-[min(49rem,calc(100vw-2rem))] origin-top-right pt-2 transition duration-200 ${
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-[0.985] opacity-0"
        }`}
      >
        <nav
          aria-label="بخش‌های سایت"
          className="max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-[1.75rem] border border-white/70 bg-white shadow-[0_30px_90px_rgba(20,50,47,0.22)] ring-1 ring-[rgba(23,100,94,0.08)]"
        >
          <div className="relative isolate overflow-hidden bg-[var(--brand-950)] px-5 py-5 text-white sm:px-6 sm:py-6">
            <div
              aria-hidden="true"
              className="absolute -left-12 -top-20 -z-10 size-52 rounded-full bg-[var(--brand-500)]/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 right-1/3 -z-10 size-44 rounded-full bg-[var(--blush-300)]/15 blur-3xl"
            />

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[0.62rem] font-black text-[var(--brand-200)]">
                  <SparklesIcon className="size-3.5" />
                  فروشگاه زیبایی و مراقبت
                </p>
                <h2 className="mt-2 text-lg font-black sm:text-xl">
                  هر بخش، مسیر مخصوص خودش
                </h2>
                <p className="mt-1 max-w-lg text-[0.65rem] leading-5 text-white/55 sm:text-[0.7rem]">
                  وارد دسته موردنظرت شو یا برای پیشنهاد شخصی، ارزیابی را شروع
                  کن.
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[0.58rem] font-black text-[var(--brand-100)]">
                {numberFormatter.format(activeDepartmentCount)} بخش فعال
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-[minmax(0,1.45fr)_minmax(14rem,0.75fr)]">
            <section
              aria-labelledby="store-departments-title"
              className="p-4 sm:p-5"
            >
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[0.6rem] font-black text-[var(--brand-700)]">
                    دسته‌بندی فروشگاه
                  </p>
                  <h3
                    id="store-departments-title"
                    className="mt-1 text-sm font-black text-[var(--ink)]"
                  >
                    محصولات مراقبتی و زیبایی
                  </h3>
                </div>
                <p className="hidden text-[0.58rem] text-[var(--muted)] sm:block">
                  بخش‌های جدید به‌مرور فعال می‌شوند
                </p>
              </div>

              <ul className="mt-4 grid grid-cols-2 gap-2">
                {departments.map((department) => (
                  <li key={department.id}>
                    <DepartmentCard
                      department={department}
                      pathname={pathname}
                      onNavigate={closeMenu}
                    />
                  </li>
                ))}
              </ul>

              {departments
                .filter(
                  (department) =>
                    department.status === "active" &&
                    department.categories &&
                    department.categories.length > 0,
                )
                .map((department) => (
                  <div
                    key={`${department.id}-categories`}
                    className="mt-4 rounded-2xl border border-[var(--brand-100)] bg-[var(--brand-50)] p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[0.65rem] font-black text-[var(--brand-800)]">
                        دسته‌های {department.title}
                      </p>
                      {department.href && (
                        <Link
                          href={department.href}
                          onClick={closeMenu}
                          className="text-[0.58rem] font-black text-[var(--brand-700)] underline decoration-[var(--brand-300)] underline-offset-4"
                        >
                          مشاهده همه
                        </Link>
                      )}
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {department.categories?.map((category) => {
                        const isActive = pathname === category.href;

                        return (
                          <li key={category.slug}>
                            <Link
                              href={category.href}
                              aria-current={isActive ? "page" : undefined}
                              onClick={closeMenu}
                              className={`inline-flex min-h-8 items-center rounded-full border px-3 text-[0.62rem] font-bold transition ${
                                isActive
                                  ? "border-[var(--brand-700)] bg-[var(--brand-700)] text-white"
                                  : "border-[var(--brand-100)] bg-white text-[var(--brand-800)] hover:border-[var(--brand-300)]"
                              }`}
                            >
                              {category.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>

                    {department.recommendationInvitation && (
                      <Link
                        href={department.recommendationInvitation.href}
                        onClick={closeMenu}
                        className="group/recommendation relative isolate mt-3 flex items-center gap-3 overflow-hidden rounded-2xl bg-[var(--brand-950)] p-3.5 text-white shadow-[0_10px_28px_rgba(10,48,46,0.13)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(10,48,46,0.2)]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-8 -top-12 -z-10 size-32 rounded-full bg-[var(--brand-500)]/40 blur-2xl"
                        />
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[var(--brand-200)]">
                          <SparklesIcon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.55rem] font-black text-[var(--blush-300)]">
                            {
                              department.recommendationInvitation
                                .eyebrow
                            }
                          </span>
                          <span className="mt-0.5 block text-[0.68rem] font-black leading-5">
                            {department.recommendationInvitation.title}
                          </span>
                          <span className="mt-1 hidden text-[0.55rem] leading-4 text-white/55 sm:block">
                            {
                              department.recommendationInvitation
                                .description
                            }
                          </span>
                          <span className="mt-2 inline-flex items-center gap-1 text-[0.58rem] font-black text-[var(--brand-100)]">
                            {
                              department.recommendationInvitation
                                .actionLabel
                            }
                            <ArrowLeftIcon className="size-3 transition-transform group-hover/recommendation:-translate-x-0.5" />
                          </span>
                        </span>
                      </Link>
                    )}
                  </div>
                ))}
            </section>

            <section
              aria-labelledby="quick-access-title"
              className="flex flex-col border-t border-[var(--border-soft)] bg-[var(--background)] p-4 sm:p-5 md:border-r md:border-t-0"
            >
              <p className="text-[0.6rem] font-black text-[var(--brand-700)]">
                میان‌بر
              </p>
              <h3
                id="quick-access-title"
                className="mt-1 text-sm font-black text-[var(--ink)]"
              >
                دسترسی سریع
              </h3>

              <ul className="mt-3 space-y-1.5">
                {SITE_PRIMARY_LINKS.map((link) => {
                  const isActive = isCurrentPath(pathname, link.href);
                  const isAssessment = link.href === "/hair-assessment";

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={closeMenu}
                        className={`group/link flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3 transition ${
                          isAssessment
                            ? "border-[var(--brand-200)] bg-white shadow-[0_8px_22px_rgba(23,100,94,0.07)]"
                            : isActive
                              ? "border-[var(--brand-100)] bg-[var(--brand-50)]"
                              : "border-transparent hover:border-[var(--border)] hover:bg-white"
                        }`}
                      >
                        <span>
                          <span className="block text-[0.68rem] font-black text-[var(--ink)]">
                            {link.label}
                          </span>
                          <span className="mt-0.5 hidden text-[0.56rem] leading-4 text-[var(--muted)] sm:block">
                            {link.description}
                          </span>
                        </span>
                        <ArrowLeftIcon className="size-3.5 shrink-0 text-[var(--brand-700)] transition-transform group-hover/link:-translate-x-0.5" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white p-4 md:mt-auto">
                <div className="flex items-center gap-2 text-[0.62rem] font-black text-[var(--brand-800)]">
                  <span className="grid size-8 place-items-center rounded-xl bg-[var(--sage-100)] text-[var(--sage-700)]">
                    <ShieldCheckIcon className="size-4" />
                  </span>
                  پیشنهاد روشن، نه انتخاب تصادفی
                </div>
                <p className="mt-2 text-[0.57rem] leading-5 text-[var(--muted)]">
                  محصولات ناسازگار ابتدا با قواعد مشخص حذف می‌شوند و دلیل هر
                  پیشنهاد را شفاف می‌بینی.
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {["متناسب با نیاز", "هماهنگ با بودجه", "قابل توضیح"].map(
                    (label) => (
                      <span
                        key={label}
                        className="rounded-full bg-[var(--brand-50)] px-2 py-1 text-[0.5rem] font-bold text-[var(--brand-700)]"
                      >
                        {label}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </section>
          </div>
        </nav>
      </div>
    </div>
  );
}

function DepartmentCard({
  department,
  pathname,
  onNavigate,
}: {
  department: StoreDepartment;
  pathname: string;
  onNavigate: () => void;
}) {
  const isActive =
    department.href !== undefined &&
    (pathname === department.href ||
      pathname.startsWith(`${department.href}/`));

  const content = (
    <>
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-xl text-[0.7rem] font-black text-[var(--brand-950)] sm:size-10"
        style={{ backgroundColor: department.accent }}
      >
        {department.monogram}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[0.68rem] font-black text-[var(--ink)]">
            {department.title}
          </span>
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[0.48rem] font-black ${
              department.status === "active"
                ? "bg-[var(--sage-100)] text-[var(--sage-700)]"
                : "bg-[var(--surface-soft)] text-[var(--muted)]"
            }`}
          >
            {department.status === "active" ? "فعال" : "به‌زودی"}
          </span>
        </span>
        <span className="mt-0.5 hidden truncate text-[0.54rem] text-[var(--muted)] sm:block">
          {department.eyebrow}
        </span>
      </span>
      {department.status === "active" && (
        <ArrowLeftIcon className="hidden size-3 shrink-0 text-[var(--brand-700)] sm:block" />
      )}
    </>
  );

  const className = `flex min-h-14 items-center gap-2 rounded-2xl border p-2.5 text-right transition sm:min-h-16 ${
    department.status === "active"
      ? isActive
        ? "border-[var(--brand-300)] bg-[var(--brand-50)] shadow-[0_7px_20px_rgba(23,100,94,0.07)]"
        : "border-[var(--border)] bg-white hover:-translate-y-0.5 hover:border-[var(--brand-300)] hover:shadow-[0_8px_22px_rgba(23,100,94,0.08)]"
      : "cursor-default border-[var(--border-soft)] bg-[var(--surface-soft)]/60"
  }`;

  if (department.status === "active" && department.href) {
    return (
      <Link
        href={department.href}
        aria-current={isActive ? "page" : undefined}
        onClick={onNavigate}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <div aria-disabled="true" className={className}>
      {content}
    </div>
  );
}

function isCurrentPath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
