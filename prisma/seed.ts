import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import {
  catalogBrands,
  catalogCategories,
  catalogProducts,
} from "./catalog-data.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  for (const brand of catalogBrands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { ...brand, isActive: true },
      create: { ...brand, isActive: true },
    });
  }

  for (const category of catalogCategories) {
    await prisma.productCategory.upsert({
      where: { slug: category.slug },
      update: { ...category, isActive: true },
      create: { ...category, isActive: true },
    });
  }

  const [storedBrands, storedCategories] = await Promise.all([
    prisma.brand.findMany({
      where: { slug: { in: catalogBrands.map((brand) => brand.slug) } },
      select: { id: true, slug: true },
    }),
    prisma.productCategory.findMany({
      where: {
        slug: { in: catalogCategories.map((category) => category.slug) },
      },
      select: { id: true, slug: true },
    }),
  ]);
  const brandIds = new Map(storedBrands.map((brand) => [brand.slug, brand.id]));
  const categoryIds = new Map(
    storedCategories.map((category) => [category.slug, category.id]),
  );

  for (const product of catalogProducts) {
    const {
      brandSlug,
      categorySlug,
      priceSourceName,
      image,
      ...catalogData
    } = product;
    const brandId = brandIds.get(brandSlug);
    const categoryId = categoryIds.get(categorySlug);

    if (!brandId || !categoryId) {
      throw new Error(`Missing seed relation for ${product.slug}.`);
    }

    const priceCheckedAt = new Date(catalogData.priceCheckedAt);
    const dataVerifiedAt = new Date(catalogData.dataVerifiedAt);
    const expiresAt = new Date(priceCheckedAt);
    expiresAt.setUTCDate(expiresAt.getUTCDate() + 7);

    const productData = {
      ...catalogData,
      priceCheckedAt,
      dataVerifiedAt,
      currency: "TOMAN" as const,
      isActive: true,
      suitableHairTypes: [...catalogData.suitableHairTypes],
      suitableScalpTypes: [...catalogData.suitableScalpTypes],
      supportedConcerns: [...catalogData.supportedConcerns],
      aliases: [...catalogData.aliases],
      keyIngredients: [...catalogData.keyIngredients],
      benefits: [...catalogData.benefits],
      claims: [...catalogData.claims],
      brandId,
      categoryId,
    };

    const storedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: productData,
      create: productData,
      select: { id: true },
    });

    await prisma.productImage.deleteMany({
      where: {
        productId: storedProduct.id,
        url: { not: image.url },
        sourceName: { in: ["فروشگاه پوست‌من", "فروشگاه داروچه"] },
      },
    });
    await prisma.productImage.updateMany({
      where: {
        productId: storedProduct.id,
        url: { not: image.url },
        isPrimary: true,
      },
      data: { isPrimary: false },
    });
    await prisma.productImage.upsert({
      where: {
        productId_url: {
          productId: storedProduct.id,
          url: image.url,
        },
      },
      update: {
        ...image,
        position: 0,
        isPrimary: true,
      },
      create: {
        ...image,
        position: 0,
        isPrimary: true,
        productId: storedProduct.id,
      },
    });

    await prisma.productPriceSnapshot.upsert({
      where: {
        productId_sourceName_observedAt: {
          productId: storedProduct.id,
          sourceName: priceSourceName,
          observedAt: priceCheckedAt,
        },
      },
      update: {
        price: product.price,
        marketPriceMin: product.marketPriceMin,
        marketPriceMax: product.marketPriceMax,
        currency: "TOMAN",
        availability: product.availability,
        sourceUrl: product.priceSourceUrl,
        expiresAt,
      },
      create: {
        productId: storedProduct.id,
        price: product.price,
        marketPriceMin: product.marketPriceMin,
        marketPriceMax: product.marketPriceMax,
        currency: "TOMAN",
        availability: product.availability,
        sourceName: priceSourceName,
        sourceUrl: product.priceSourceUrl,
        observedAt: priceCheckedAt,
        expiresAt,
      },
    });
  }

  await prisma.product.updateMany({
    where: {
      slug: { notIn: catalogProducts.map((product) => product.slug) },
      isActive: true,
    },
    data: {
      isActive: false,
      availability: "UNKNOWN",
    },
  });

  const [activeProducts, imageCount, snapshotCount] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.productImage.count({
      where: { product: { isActive: true }, isPrimary: true },
    }),
    prisma.productPriceSnapshot.count({
      where: { product: { isActive: true } },
    }),
  ]);

  console.log(
    `Seeded ${activeProducts} active hair-care products, ${imageCount} primary images, and ${snapshotCount} price snapshots.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
