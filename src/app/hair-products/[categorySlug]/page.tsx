import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontProductsByCategory } from "@/features/hair-assessment/product-repository";
import { HAIR_PRODUCT_CATEGORIES } from "@/features/hair-products/categories";
import { HairProductList } from "../product-list";

type PageProps = {
  params: Promise<{ categorySlug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = HAIR_PRODUCT_CATEGORIES.find(
    (item) => item.slug === categorySlug,
  );

  return { title: category ? `${category.name} مو` : "دسته محصولات مو" };
}

export default async function HairProductCategoryPage({ params }: PageProps) {
  const { categorySlug } = await params;

  if (
    !HAIR_PRODUCT_CATEGORIES.some(
      (category) => category.slug === categorySlug,
    )
  ) {
    notFound();
  }

  const products = await getStorefrontProductsByCategory(categorySlug);

  return (
    <HairProductList
      activeCategory={categorySlug}
      products={products.map((product) => ({
        ...product,
        price: Number(product.price),
      }))}
    />
  );
}
