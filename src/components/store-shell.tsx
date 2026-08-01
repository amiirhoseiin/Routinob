import Image from "next/image";
import Link from "next/link";
import { getCurrentUser, type CurrentUser } from "@/features/auth/session";
import { getGuestCartQuantity } from "@/features/cart/guest-cart";
import { getCartQuantityForUser } from "@/features/cart/repository";
import {
  ArrowLeftIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  UserIcon,
} from "./icons";
import { SiteMenu } from "./site-menu";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const cartQuantity = user
    ? await getCartQuantityForUser(user.id)
    : await getGuestCartQuantity();

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(74,105,99,0.14)] bg-[rgba(255,250,245,0.9)] shadow-[0_10px_35px_rgba(35,49,47,0.05)] backdrop-blur-xl">
      <div className="store-container flex h-16 items-center gap-2 px-4 sm:h-[4.5rem] sm:gap-3 sm:px-6 lg:px-8">
        <SiteMenu />

        <Link
          href="/"
          aria-label="روتینوب، صفحه اصلی"
          className="inline-flex min-h-11 shrink-0 items-center"
        >
          <Image
            src="/images/brand/routinob-logo-horizontal-dark.png"
            width={640}
            height={200}
            alt=""
            loading="eager"
            sizes="(max-width: 639px) 7rem, 9.5rem"
            className="h-auto w-24 sm:w-[9.5rem]"
          />
        </Link>

        <p className="mx-auto hidden items-center gap-2.5 text-xs font-bold text-[var(--muted)] lg:inline-flex">
          <span
            aria-hidden="true"
            className="h-px w-5 bg-[var(--brand-300)]"
          />
          مراقبت مو، متناسب با نیاز تو
        </p>

        <HeaderAccountLink user={user} />

        <Link
          href="/cart"
          aria-label={`سبد خرید، ${cartQuantity} محصول`}
          title="سبد خرید من"
          className="relative hidden min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/85 px-3 text-[var(--brand-800)] shadow-[0_8px_24px_rgba(35,49,47,0.06)] transition duration-200 hover:-translate-y-px hover:border-[var(--brand-300)] hover:bg-white sm:inline-flex"
        >
          <ShoppingBagIcon className="size-[1.15rem]" />
          <span className="hidden text-[0.68rem] font-black lg:inline">
            سبد خرید
          </span>
          {cartQuantity > 0 && (
            <span className="absolute -left-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-[var(--blush-400)] px-1 text-[0.58rem] font-black text-[var(--brand-950)] ring-2 ring-white">
              {new Intl.NumberFormat("fa-IR").format(cartQuantity)}
            </span>
          )}
        </Link>

        <Link
          href="/hair-assessment"
          aria-label="روتین مناسبت رو بساز"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full bg-[var(--brand-700)] px-2.5 text-[0.68rem] font-black text-white shadow-[0_8px_24px_rgba(23,100,94,0.18)] transition duration-200 hover:-translate-y-px hover:bg-[var(--brand-800)] hover:shadow-[0_10px_28px_rgba(23,100,94,0.23)] sm:gap-2 sm:px-5 sm:text-sm"
        >
          <span className="sm:hidden">ساخت روتین</span>
          <span className="hidden sm:inline">روتین مناسبت رو بساز</span>
          <ArrowLeftIcon className="size-3.5 sm:size-4" />
        </Link>
      </div>
    </header>
  );
}

function HeaderAccountLink({ user }: { user: CurrentUser | null }) {
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const initial = firstName?.slice(0, 1) || "ر";

  return (
    <Link
      href={user ? "/account" : "/account/sign-in"}
      aria-label={user ? `مشاهده پروفایل ${firstName ?? ""}`.trim() : "ورود یا عضویت"}
      title={user ? "پروفایل من" : "ورود یا عضویت"}
      className="group ms-auto inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/85 px-0 text-[var(--brand-800)] shadow-[0_8px_24px_rgba(35,49,47,0.06)] transition duration-200 hover:-translate-y-px hover:border-[var(--brand-300)] hover:bg-white sm:px-3.5 lg:ms-0"
    >
      {user ? (
        <span className="relative grid size-8 place-items-center rounded-full bg-[var(--brand-100)] text-xs font-black">
          {initial}
          <span
            aria-hidden="true"
            className="absolute bottom-0 end-0 size-2.5 rounded-full border-2 border-white bg-[var(--sage-700)]"
          />
        </span>
      ) : (
        <span className="grid size-8 place-items-center rounded-full bg-[var(--brand-50)] transition group-hover:bg-[var(--brand-100)]">
          <UserIcon className="size-[1.15rem]" />
        </span>
      )}

      <span className="hidden text-[0.68rem] font-black sm:inline">
        {user ? firstName || "پروفایل من" : "ورود / عضویت"}
      </span>
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--brand-950)] text-white">
      <div className="store-container grid gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_0.7fr_0.7fr] lg:px-8 lg:py-16">
        <div className="max-w-md">
          <Link
            href="/"
            aria-label="روتینوب، صفحه اصلی"
            className="inline-flex min-h-11 items-center transition-opacity hover:opacity-90"
          >
            <Image
              src="/images/brand/routinob-logo-vertical.png"
              width={512}
              height={416}
              alt=""
              sizes="10.5rem"
              className="h-auto w-[10.5rem]"
            />
          </Link>
          <p className="mt-5 text-sm leading-8 text-white/65">
            روتینوب کمک می‌کند میان انتخاب‌های زیاد، محصولی را پیدا کنید که با
            نیاز واقعی، ترجیحات و بودجه شما هماهنگ باشد؛ با دلیل روشن برای هر
            پیشنهاد.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/75">
            <ShieldCheckIcon className="size-4 text-[var(--blush-300)]" />
            پیشنهادها مستقل، قطعی و قابل توضیح‌اند
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold">دسترسی سریع</h2>
          <ul className="mt-5 space-y-3 text-sm text-white/60">
            <li>
              <Link className="transition hover:text-white" href="/">
                صفحه اصلی
              </Link>
            </li>
            <li>
              <Link
                className="transition hover:text-white"
                href="/hair-assessment"
              >
                ارزیابی رایگان مو
              </Link>
            </li>
            <li>
              <Link className="transition hover:text-white" href="/#how-it-works">
                روش انتخاب محصول
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold">دسته‌های فروشگاه</h2>
          <ul className="mt-5 space-y-3 text-sm text-white/60">
            <li>
              <Link
                className="transition hover:text-white"
                href="/hair-assessment"
              >
                مراقبت مو
              </Link>
            </li>
            <li>مراقبت پوست — به‌زودی</li>
            <li>آرایش و زیبایی — به‌زودی</li>
            <li>مراقبت بدن — به‌زودی</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="store-container flex flex-col gap-2 px-4 py-5 text-[0.7rem] text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© ۱۴۰۵ روتینوب — همراه انتخاب‌های آگاهانه‌تر</p>
          <p>نسخه فعلی فروشگاه بر مراقبت مو تمرکز دارد.</p>
        </div>
      </div>
    </footer>
  );
}
