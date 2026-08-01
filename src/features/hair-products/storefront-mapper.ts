import type { getStorefrontProductsByCategory } from "../hair-assessment/product-repository";
import type { StorefrontHairProduct } from "./product-filters";

type StoredStorefrontProduct = Awaited<
  ReturnType<typeof getStorefrontProductsByCategory>
>[number];

export function toStorefrontHairProduct(
  product: StoredStorefrontProduct,
): StorefrontHairProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    englishName: product.englishName,
    aliases: product.aliases,
    shortDescription: product.shortDescription,
    price: Number(product.price),
    priceConfidence: product.priceConfidence,
    priceCheckedAt: product.priceCheckedAt?.toISOString() ?? null,
    sizeValue: product.sizeValue ? Number(product.sizeValue) : null,
    sizeUnit: product.sizeUnit,
    keyIngredients: product.keyIngredients,
    benefits: product.benefits,
    claims: product.claims,
    availability: product.availability,
    requiresProfessionalReview: product.requiresProfessionalReview,
    applicationArea: product.applicationArea,
    suitableHairTypes: product.suitableHairTypes,
    suitableScalpTypes: product.suitableScalpTypes,
    supportedConcerns: product.supportedConcerns,
    isColorSafe: product.isColorSafe,
    hasStrongFragrance: product.hasStrongFragrance,
    images: product.images.map((image) => ({
      url: image.url,
      altText: image.altText,
    })),
    category: {
      name: product.category.name,
      slug: product.category.slug,
    },
    brand: {
      name: product.brand.name,
      slug: product.brand.slug,
    },
  };
}
