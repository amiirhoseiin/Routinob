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
      products={products.map((product) => ({
        ...product,
        price: Number(product.price),
      }))}
    />
  );
}
