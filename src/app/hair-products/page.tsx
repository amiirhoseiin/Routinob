import type { Metadata } from "next";
import { connection } from "next/server";
import { getStorefrontProductsByCategory } from "@/features/hair-assessment/product-repository";
import { HairProductList } from "./product-list";

export const metadata: Metadata = {
  title: "محصولات مراقبت از مو",
  description: "مشاهده مستقیم محصولات مراقبت از مو بدون نیاز به پرسشنامه",
};

export default async function HairProductsPage() {
  await connection();
  const products = await getStorefrontProductsByCategory();

  return (
    <HairProductList
      key="all-hair-products"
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
