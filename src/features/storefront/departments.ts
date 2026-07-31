import { HAIR_PRODUCT_CATEGORIES } from "@/features/hair-products/categories";

export type StoreDepartment = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  monogram: string;
  accent: string;
  status: "active" | "planned";
  href?: string;
  categories?: readonly {
    slug: string;
    name: string;
    href: string;
  }[];
  recommendationInvitation?: {
    eyebrow: string;
    title: string;
    description: string;
    actionLabel: string;
    meta: string;
    href: string;
  };
};

export const HAIR_RECOMMENDATION_INVITATION = {
  eyebrow: "هر مو، مراقبت مخصوص خودش رو می‌خواد",
  title: "بذار اول موهات رو بهتر بشناسیم",
  description:
    "چند سؤال کوتاه درباره‌ی موهات، پوست سرت و چیزهایی که برات مهمه جواب بده؛ بعد از بین محصولات موجود، گزینه‌هایی رو نشونت می‌دیم که بیشتر با نیازها و بودجه‌ات جورند.",
  actionLabel: "پیشنهادهای مخصوص موهام رو پیدا کنم",
  meta: "شروعش فقط با ۶ سؤال کوتاهه",
  href: "/hair-assessment",
} as const;

export const STORE_DEPARTMENTS: readonly StoreDepartment[] = [
  {
    id: "hair-care",
    title: "مراقبت مو",
    eyebrow: "شامپو، ماسک، سرم و بیشتر",
    description: "انتخاب محصول بر اساس نوع مو، پوست سر و نیاز واقعی",
    monogram: "مو",
    accent: "#b6ddd6",
    status: "active",
    href: "/hair-products",
    categories: HAIR_PRODUCT_CATEGORIES.map((category) => ({
      ...category,
      href: `/hair-products/${category.slug}`,
    })),
    recommendationInvitation: HAIR_RECOMMENDATION_INVITATION,
  },
  {
    id: "skin-care",
    title: "مراقبت پوست",
    eyebrow: "پاک‌سازی، آبرسانی و درمان",
    description: "محصولات متناسب با نوع و دغدغه‌های پوست",
    monogram: "پو",
    accent: "#f3ced5",
    status: "planned",
  },
  {
    id: "makeup",
    title: "آرایش و زیبایی",
    eyebrow: "چهره، چشم و لب",
    description: "انتخاب‌های آرایشی متناسب با سلیقه و نیاز شما",
    monogram: "آر",
    accent: "#e2d8ef",
    status: "planned",
  },
  {
    id: "fragrance",
    title: "عطر و رایحه",
    eyebrow: "رایحه‌های شخصی و روزانه",
    description: "رایحه‌ها بر اساس سبک و ترجیحات شخصی",
    monogram: "عط",
    accent: "#f2dfc0",
    status: "planned",
  },
  {
    id: "body-care",
    title: "مراقبت بدن",
    eyebrow: "شست‌وشو، رطوبت و آرامش",
    description: "مراقبت روزمره برای نیازهای مختلف پوست بدن",
    monogram: "بد",
    accent: "#d5e8e3",
    status: "planned",
  },
  {
    id: "personal-care",
    title: "بهداشت شخصی",
    eyebrow: "انتخاب‌های روزمره مطمئن",
    description: "محصولات کاربردی برای مراقبت و بهداشت روزانه",
    monogram: "به",
    accent: "#cfe5ea",
    status: "planned",
  },
];

export const SITE_PRIMARY_LINKS = [
  {
    href: "/",
    label: "صفحه اصلی",
    description: "بازگشت به شروع روتینوب",
  },
  {
    href: "/#how-it-works",
    label: "روتینوب چطور انتخاب می‌کند؟",
    description: "مراحل ارزیابی و پیشنهاد محصول",
  },
  {
    href: "/hair-assessment",
    label: "ارزیابی و ساخت روتین مو",
    description: "پیشنهاد شخصی بر اساس نیازهای شما",
  },
  {
    href: "/shopping",
    label: "خرید برای خودم یا دیگری",
    description: "انتخاب شخص و دیدن پیشنهادهای همان پروفایل",
  },
  {
    href: "/cart",
    label: "سبد خرید من",
    description: "روتین ذخیره‌شده و محصول‌های انتخابی",
  },
  {
    href: "/account",
    label: "حساب من و پروفایل‌ها",
    description: "مدیریت اطلاعات خودتان و افراد دیگر",
  },
] as const;
