import { prisma } from "@/lib/prisma";

export async function getActiveRecommendationProducts() {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
      suitableHairTypes: { isEmpty: false },
      suitableScalpTypes: { isEmpty: false },
    },
    include: {
      brand: true,
      category: true,
    },
  });
}

export async function getStorefrontProducts(limit = 4) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    take: limit,
    include: {
      brand: true,
      category: true,
    },
  });
}

export async function getStorefrontProductsByCategory(categorySlug?: string) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
      ...(categorySlug
        ? { category: { slug: categorySlug, isActive: true } }
        : {}),
    },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    include: {
      brand: true,
      category: true,
    },
  });
}
