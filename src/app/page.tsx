import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CategoryTile } from "@/components/category-tile";
import {
  ArrowLeftIcon,
  QuoteIcon,
} from "@/components/icons";
import { HeroSection } from "@/components/hero-section";
import { ProductCard } from "@/components/product-card";
import { BeautyVisualStory } from "@/components/interactive-beauty-visuals";
import { getStorefrontProducts } from "@/features/hair-assessment/product-repository";

const categories = [
  {
    title: "مراقبت مو",
    eyebrow: "شامپو، ماسک، سرم و بیشتر",
    monogram: "مو",
    accent: "#b6ddd6",
    href: "/hair-products",
    active: true,
  },
  {
    title: "مراقبت پوست",
    eyebrow: "پاک‌سازی، آبرسانی و درمان",
    monogram: "پو",
    accent: "#f3ced5",
  },
  {
    title: "آرایش و زیبایی",
    eyebrow: "چهره، چشم و لب",
    monogram: "آر",
    accent: "#e2d8ef",
  },
  {
    title: "عطر و رایحه",
    eyebrow: "رایحه‌های شخصی و روزانه",
    monogram: "عط",
    accent: "#f2dfc0",
  },
  {
    title: "مراقبت بدن",
    eyebrow: "شست‌وشو، رطوبت و آرامش",
    monogram: "بد",
    accent: "#d5e8e3",
  },
  {
    title: "بهداشت شخصی",
    eyebrow: "انتخاب‌های روزمره مطمئن",
    monogram: "به",
    accent: "#cfe5ea",
  },
] as const;

export default function Home() {
  return (
    <main id="main-content">
      <HeroSection />

      <BeautyVisualStory />

      <section id="categories" className="store-container scroll-mt-32 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="همه زیبایی، در یک مقصد"
          title="دسته‌ای که دنبالش هستی"
          description="فروشگاه روتینوب برای همه نیازهای زیبایی و مراقبت شخصی طراحی شده؛ شروع ما از مراقبت مو است."
        />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <CategoryTile key={category.title} {...category} />
          ))}
        </div>
      </section>

      <section className="overflow-hidden bg-[var(--brand-950)] text-white">
        <div className="store-container grid gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="grid size-12 place-items-center rounded-2xl bg-white/10 text-[var(--blush-300)]">
              <QuoteIcon className="size-6" />
            </div>
            <h2 className="text-balance mt-6 text-3xl font-extrabold leading-[1.6] sm:text-4xl">
              «بهترین محصول» برای همه یکی نیست.
            </h2>
          </div>
          <div>
            <p className="max-w-2xl text-sm leading-8 text-white/65 sm:text-base sm:leading-9">
              نوع مو، پوست سر، رنگ‌شدگی، رایحه و بودجه روی انتخاب درست اثر
              می‌گذارند. روتینوب این تفاوت‌ها را به معیارهای روشن تبدیل می‌کند
              و محصولاتی را نشان می‌دهد که از فیلترهای واقعی شما عبور کرده‌اند.
            </p>
            <Link
              href="/hair-assessment"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-black text-[var(--brand-950)] transition hover:bg-[var(--blush-100)]"
            >
              پیشنهاد مناسب من
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="products" className="store-container scroll-mt-32 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="ویترین مراقبت مو"
            title="محصولات موجود در کاتالوگ"
            description="نمونه‌ای از محصولاتی که در ارزیابی شخصی شما بررسی می‌شوند."
          />
          <Link
            href="/hair-assessment"
            className="inline-flex items-center gap-2 text-sm font-black text-[var(--brand-700)]"
          >
            پیدا کردن محصول مناسب من
            <ArrowLeftIcon className="size-4" />
          </Link>
        </div>

        <Suspense fallback={<ProductGridFallback />}>
          <StorefrontProductGrid />
        </Suspense>
      </section>

      <section id="how-it-works" className="scroll-mt-32 bg-white">
        <div className="store-container px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="ساده، شفاف و شخصی"
            title="از شناخت تا انتخاب، در سه قدم"
            description="بدون حدس و بدون فهرست‌های عمومی؛ هر نتیجه از پاسخ‌های خود شما ساخته می‌شود."
            centered
          />
          <div className="relative mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                number: "۰۱",
                title: "نیازت را می‌شناسیم",
                text: "نوع مو، پوست سر، دغدغه اصلی و ترجیح‌هایت را در شش سؤال کوتاه می‌پرسیم.",
              },
              {
                number: "۰۲",
                title: "ناسازگارها حذف می‌شوند",
                text: "محصولات خارج از بودجه یا ناسازگار با ویژگی‌های تو وارد نتایج نمی‌شوند.",
              },
              {
                number: "۰۳",
                title: "بهترین تطابق‌ها را می‌بینی",
                text: "محصولات باقی‌مانده رتبه‌بندی می‌شوند و دلیل هر پیشنهاد را شفاف می‌بینی.",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="relative rounded-[1.6rem] border border-[var(--border)] bg-[var(--background)] p-6"
              >
                <span className="text-3xl font-black text-[var(--brand-200)]">
                  {step.number}
                </span>
                <h3 className="mt-6 text-lg font-black text-[var(--ink)]">
                  {step.title}
                </h3>
                <p className="mt-3 text-xs leading-7 text-[var(--muted)]">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="store-container px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-[var(--brand-100)] px-6 py-12 text-center sm:px-10 lg:py-16">
          <div className="absolute -right-20 -top-24 size-64 rounded-full bg-white/40 blur-2xl" />
          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-black text-[var(--brand-700)]">
              آماده‌ای انتخاب مطمئن‌تری داشته باشی؟
            </p>
            <h2 className="text-balance mt-4 text-3xl font-extrabold leading-[1.6] text-[var(--ink)] sm:text-4xl">
              اولین پیشنهاد شخصی تو کمتر از یک دقیقه فاصله دارد
            </h2>
            <Link
              href="/hair-assessment"
              className="mt-7 inline-flex min-h-13 items-center gap-2 rounded-full bg-[var(--brand-700)] px-7 text-sm font-black text-white shadow-[var(--shadow-brand)]"
            >
              شروع ارزیابی مو
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

async function StorefrontProductGrid() {
  await connection();
  const storedProducts = await getStorefrontProducts(4);
  const products = storedProducts.map((product) => ({
    ...product,
    price: Number(product.price),
  }));

  if (products.length === 0) {
    return (
      <div className="mt-9 rounded-3xl border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] p-8 text-center">
        <p className="font-bold text-[var(--ink)]">
          کاتالوگ محصولات در حال تکمیل است.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductGridFallback() {
  return (
    <div
      aria-label="در حال بارگذاری ویترین محصولات"
      className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white"
        >
          <div className="aspect-[4/3] animate-pulse bg-[var(--brand-100)]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded-full bg-[var(--border)]" />
            <div className="h-5 w-4/5 animate-pulse rounded-full bg-[var(--border)]" />
            <div className="h-3 w-full animate-pulse rounded-full bg-[var(--border-soft)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs font-black text-[var(--brand-700)]">{eyebrow}</p>
      <h2 className="text-balance mt-3 text-3xl font-extrabold leading-[1.55] text-[var(--ink)] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
        {description}
      </p>
    </div>
  );
}
