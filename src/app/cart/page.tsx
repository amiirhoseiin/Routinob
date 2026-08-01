import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CheckIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TrashIcon,
} from "@/components/icons";
import { ProductVisual } from "@/components/product-card";
import { getCurrentUser } from "@/features/auth/session";
import { getGuestCart } from "@/features/cart/guest-cart";
import {
  getCartForUser,
  getCartItemsForGuest,
} from "@/features/cart/repository";
import { removeCartItem, updateCartItemQuantity } from "./actions";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "محصول‌های روتین و انتخاب‌های دیگر شما در یک سبد ماندگار",
};

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const items = user
    ? (await getCartForUser(user.id))?.items ?? []
    : await getCartItemsForGuest(await getGuestCart());
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  );

  return (
    <main id="main-content" className="flex-1">
      <section className="overflow-hidden border-b border-[var(--border)] bg-[linear-gradient(135deg,var(--brand-950),var(--brand-800))] text-white">
        <div className="store-container relative px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div
            aria-hidden="true"
            className="absolute -left-16 -top-24 size-72 rounded-full bg-[var(--blush-300)]/20 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-black text-[var(--blush-300)]">
                <ShoppingBagIcon className="size-4" />
                انتخاب‌هایت همین‌جا می‌مانند
              </p>
              <h1 className="mt-3 text-3xl font-black leading-[1.5] sm:text-4xl">
                سبد خریدت، آماده‌ی ادامه‌دادنه
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-8 text-white/70">
                روتینت را یک‌جا نگه دار و هر محصول دیگری که دوست داشتی از
                فروشگاه به همین سبد اضافه کن.
              </p>
            </div>
            <Link
              href="/hair-products"
              className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[var(--blush-300)] px-6 text-sm font-black text-[var(--brand-950)] transition hover:-translate-y-px hover:bg-white"
            >
              محصول‌های بیشتری می‌خواهم
              <ArrowLeftIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="store-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {params.added === "routine" && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-[1.4rem] border border-[var(--sage-100)] bg-[var(--sage-100)]/55 p-4 text-[var(--sage-700)]"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
              <CheckIcon className="size-4" />
            </span>
            <div>
              <p className="text-sm font-black">روتین به سبد خرید اضافه شد</p>
              <p className="mt-1 text-xs leading-6 text-[var(--ink)]">
                حالا می‌توانی تعدادها را تنظیم کنی یا از فروشگاه محصول‌های
                دیگری به انتخابت اضافه کنی.
              </p>
            </div>
          </div>
        )}

        {items.length > 0 ? (
          <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
            <section aria-labelledby="cart-items-title">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                    انتخاب‌های فعلی
                  </p>
                  <h2
                    id="cart-items-title"
                    className="mt-1 text-2xl font-black text-[var(--ink)]"
                  >
                    محصول‌های داخل سبد
                  </h2>
                </div>
                <span className="rounded-full bg-[var(--brand-50)] px-3 py-1.5 text-xs font-black text-[var(--brand-800)]">
                  {numberFormatter.format(itemCount)} عدد
                </span>
              </div>

              <ul className="mt-5 space-y-4">
                {items.map((item) => {
                  const product = item.product;
                  const unitPrice = Number(product.price);

                  return (
                    <li
                      key={item.id}
                      className="overflow-hidden rounded-[1.6rem] border border-[var(--border)] bg-white shadow-[0_12px_38px_rgba(55,37,43,0.05)]"
                    >
                      <div className="grid sm:grid-cols-[10rem_1fr]">
                        <ProductVisual
                          categorySlug={product.category.slug}
                          categoryName={product.category.name}
                          image={product.images[0]}
                        />
                        <div className="flex flex-col p-5 sm:p-6">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-[0.65rem] font-black text-[var(--brand-700)]">
                                {product.brand.name} · {product.category.name}
                              </p>
                              <h3 className="mt-1 text-lg font-black leading-8 text-[var(--ink)]">
                                <Link
                                  href={`/hair-products/item/${product.slug}`}
                                  className="transition hover:text-[var(--brand-700)]"
                                >
                                  {product.name}
                                </Link>
                              </h3>
                            </div>
                            <p className="text-base font-black text-[var(--ink)]">
                              {numberFormatter.format(unitPrice * item.quantity)}{" "}
                              <span className="text-[0.62rem] font-medium">
                                تومان
                              </span>
                            </p>
                          </div>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
                            <div className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface-soft)] p-1">
                              <form action={updateCartItemQuantity}>
                                <input
                                  type="hidden"
                                  name="cartItemId"
                                  value={item.id}
                                />
                                <input
                                  type="hidden"
                                  name="quantity"
                                  value={item.quantity - 1}
                                />
                                <button
                                  type="submit"
                                  disabled={item.quantity <= 1}
                                  aria-label={`کم کردن تعداد ${product.name}`}
                                  className="grid size-9 place-items-center rounded-full bg-white text-lg font-black text-[var(--brand-800)] shadow-sm disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  −
                                </button>
                              </form>
                              <span className="min-w-10 text-center text-sm font-black text-[var(--ink)]">
                                {numberFormatter.format(item.quantity)}
                              </span>
                              <form action={updateCartItemQuantity}>
                                <input
                                  type="hidden"
                                  name="cartItemId"
                                  value={item.id}
                                />
                                <input
                                  type="hidden"
                                  name="quantity"
                                  value={item.quantity + 1}
                                />
                                <button
                                  type="submit"
                                  disabled={item.quantity >= 99}
                                  aria-label={`بیشتر کردن تعداد ${product.name}`}
                                  className="grid size-9 place-items-center rounded-full bg-white text-lg font-black text-[var(--brand-800)] shadow-sm disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  +
                                </button>
                              </form>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <Link
                                href={`/hair-products/item/${product.slug}`}
                                className="text-xs font-black text-[var(--brand-700)]"
                              >
                                جزئیات محصول
                              </Link>
                              <form action={removeCartItem}>
                                <input
                                  type="hidden"
                                  name="cartItemId"
                                  value={item.id}
                                />
                                <button
                                  type="submit"
                                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 text-xs font-black text-rose-800"
                                >
                                  <TrashIcon className="size-3.5" />
                                  حذف
                                </button>
                              </form>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside className="rounded-[1.7rem] border border-[var(--brand-200)] bg-[linear-gradient(150deg,#fff,var(--brand-50))] p-6 shadow-[0_16px_45px_rgba(55,37,43,0.07)] lg:sticky lg:top-24">
              <p className="flex items-center gap-2 text-xs font-black text-[var(--brand-700)]">
                <SparklesIcon className="size-4" />
                خلاصه سبد
              </p>
              <dl className="mt-5 space-y-3 text-xs">
                <div className="flex justify-between gap-4 text-[var(--muted)]">
                  <dt>تعداد محصول</dt>
                  <dd className="font-black text-[var(--ink)]">
                    {numberFormatter.format(itemCount)} عدد
                  </dd>
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-[var(--border)] pt-4">
                  <dt className="font-black text-[var(--ink)]">مجموع فعلی</dt>
                  <dd className="text-xl font-black text-[var(--brand-950)]">
                    {numberFormatter.format(total)}{" "}
                    <span className="text-[0.62rem] font-medium">تومان</span>
                  </dd>
                </div>
              </dl>
              <p className="mt-4 rounded-xl bg-white px-3 py-2 text-[0.62rem] leading-5 text-[var(--muted)]">
                قیمت‌ها از آخرین اطلاعات کاتالوگ محاسبه شده‌اند و پیش از خرید
                نهایی باید موجودی و قیمت فروشنده بررسی شود.
              </p>
              {user ? (
                <Link
                  href="/hair-products"
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-sm font-black text-white shadow-[var(--shadow-brand)]"
                >
                  ادامه خرید از فروشگاه
                  <ArrowLeftIcon className="size-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/account/sign-up?next=%2Fcart"
                    className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-sm font-black text-white shadow-[var(--shadow-brand)]"
                  >
                    عضویت و ادامه فرایند خرید
                    <ArrowLeftIcon className="size-4" />
                  </Link>
                  <p className="mt-2 text-center text-[0.62rem] leading-5 text-[var(--muted)]">
                    سبد فعلی بعد از عضویت یا ورود، خودکار به حساب شما منتقل می‌شود.
                  </p>
                </>
              )}
              <Link
                href={user ? "/shopping" : "/hair-products"}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--brand-200)] bg-white px-4 text-xs font-black text-[var(--brand-800)]"
              >
                {user ? "پیشنهادهای شخصی بیشتر" : "افزودن محصول‌های بیشتر"}
              </Link>
            </aside>
          </div>
        ) : (
          <section className="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-[var(--brand-300)] bg-[var(--brand-50)] p-8 text-center sm:p-12">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-[var(--brand-700)] shadow-sm">
              <ShoppingBagIcon className="size-7" />
            </span>
            <h2 className="mt-5 text-2xl font-black text-[var(--ink)]">
              سبد خرید هنوز خالیه
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[var(--muted)]">
              می‌توانی اول روتین پیشنهادی‌ات را یک‌جا اضافه کنی یا مستقیم بین
              محصولات فروشگاه بچرخی.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/hair-products"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white"
              >
                دیدن محصولات مو
                <ArrowLeftIcon className="size-4" />
              </Link>
              {user && (
                <Link
                  href="/account"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--brand-200)] bg-white px-6 text-xs font-black text-[var(--brand-800)]"
                >
                  دیدن روتین‌های من
                </Link>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
