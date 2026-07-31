import type { Metadata } from "next";
import { connection } from "next/server";
import { getStorefrontProductsByCategory } from "@/features/hair-assessment/product-repository";
import { toStorefrontHairProduct } from "@/features/hair-products/storefront-mapper";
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
      products={products.map(toStorefrontHairProduct)}
    />
  );
}
