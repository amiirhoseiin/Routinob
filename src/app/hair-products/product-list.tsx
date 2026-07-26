import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { HAIR_PRODUCT_CATEGORIES } from "@/features/hair-products/categories";

type Product = Parameters<typeof ProductCard>[0]["product"];

export function HairProductList({
  products,
  activeCategory,
}: {
  products: Product[];
  activeCategory?: string;
}) {
  const categoryName = HAIR_PRODUCT_CATEGORIES.find(
    (category) => category.slug === activeCategory,
  )?.name;

  return (
    <main id="main-content" className="flex-1">
      <section className="border-b border-[var(--border)] bg-[var(--brand-50)]">
        <div className="store-container px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-xs font-bold text-[var(--brand-700)]">
            فروشگاه مراقبت از مو
          </p>
          <h1 className="mt-3 text-3xl font-black text-[var(--ink)] sm:text-4xl">
            {categoryName ?? "همه محصولات مو"}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            محصولات این بخش را مستقیماً و بدون تکمیل پرسشنامه مشاهده کنید.
          </p>
        </div>
      </section>

      <section className="store-container px-4 py-10 sm:px-6 lg:px-8">
        <nav
          aria-label="فیلتر دسته محصولات مو"
          className="mb-8 flex flex-wrap gap-2"
        >
          <CategoryLink href="/hair-products" active={!activeCategory}>
            همه
          </CategoryLink>
          {HAIR_PRODUCT_CATEGORIES.map((category) => (
            <CategoryLink
              key={category.slug}
              href={`/hair-products/${category.slug}`}
              active={activeCategory === category.slug}
            >
              {category.name}
            </CategoryLink>
          ))}
        </nav>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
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
              محصولی در این دسته ثبت نشده است
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              بعد از اضافه شدن محصول به کاتالوگ، در همین صفحه نمایش داده می‌شود.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

function CategoryLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
        active
          ? "border-[var(--brand-700)] bg-[var(--brand-700)] text-white"
          : "border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand-300)]"
      }`}
    >
      {children}
    </Link>
  );
}
