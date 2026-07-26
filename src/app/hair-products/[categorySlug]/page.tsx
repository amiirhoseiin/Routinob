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

  const products = await getStorefrontProductsByCategory();

  return (
    <HairProductList
      key={categorySlug}
      activeCategory={categorySlug}
      products={products.map((product) => ({
        id: product.id,
        name: product.name,
        shortDescription: product.shortDescription,
        price: Number(product.price),
        suitableHairTypes: product.suitableHairTypes,
        suitableScalpTypes: product.suitableScalpTypes,
        supportedConcerns: product.supportedConcerns,
        isColorSafe: product.isColorSafe,
        hasStrongFragrance: product.hasStrongFragrance,
        category: {
          name: product.category.name,
          slug: product.category.slug,
        },
        brand: {
          name: product.brand.name,
          slug: product.brand.slug,
        },
      }))}
    />
  );
}
