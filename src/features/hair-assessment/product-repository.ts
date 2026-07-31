import { prisma } from "@/lib/prisma";

export async function getActiveRecommendationProducts() {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
      availability: { in: ["IN_STOCK", "LIMITED"] },
      requiresProfessionalReview: false,
      brand: { isActive: true },
      category: { isActive: true },
    },
    include: {
      brand: true,
      category: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { position: "asc" }],
        take: 1,
      },
    },
  });
}

export async function getStorefrontProducts(limit = 4) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
      brand: { isActive: true },
      category: { isActive: true },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    take: limit,
    include: {
      brand: true,
      category: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { position: "asc" }],
        take: 1,
      },
    },
  });
}

export async function getStorefrontProductsByCategory(categorySlug?: string) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      price: { gt: 0 },
      brand: { isActive: true },
      ...(categorySlug
        ? { category: { slug: categorySlug, isActive: true } }
        : { category: { isActive: true } }),
    },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    include: {
      brand: true,
      category: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { position: "asc" }],
        take: 1,
      },
    },
  });
}

export async function getStorefrontProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
      price: { gt: 0 },
      brand: { isActive: true },
      category: { isActive: true },
    },
    include: {
      brand: true,
      category: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { position: "asc" }],
      },
      priceSnapshots: {
        orderBy: { observedAt: "desc" },
        take: 5,
      },
    },
  });
}
