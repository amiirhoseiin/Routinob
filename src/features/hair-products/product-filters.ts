import type {
  HairType,
  PrimaryConcern,
  ScalpType,
} from "@/features/hair-assessment/types";

export type StorefrontHairProduct = {
  id: string;
  name: string;
  shortDescription: string | null;
  price: number;
  suitableHairTypes: HairType[];
  suitableScalpTypes: ScalpType[];
  supportedConcerns: PrimaryConcern[];
  isColorSafe: boolean | null;
  hasStrongFragrance: boolean;
  category: { name: string; slug: string };
  brand: { name: string; slug: string };
};

export type HairProductFilters = {
  categorySlugs: string[];
  brandSlugs: string[];
  hairTypes: HairType[];
  scalpTypes: ScalpType[];
  concerns: PrimaryConcern[];
  minimumPrice: number;
  maximumPrice: number;
  colorSafeOnly: boolean;
  withoutStrongFragrance: boolean;
};

export function filterHairProducts(
  products: StorefrontHairProduct[],
  filters: HairProductFilters,
) {
  return products.filter((product) => {
    if (
      filters.categorySlugs.length > 0 &&
      !filters.categorySlugs.includes(product.category.slug)
    ) {
      return false;
    }

    if (
      filters.brandSlugs.length > 0 &&
      !filters.brandSlugs.includes(product.brand.slug)
    ) {
      return false;
    }

    if (
      filters.hairTypes.length > 0 &&
      !filters.hairTypes.some((hairType) =>
        product.suitableHairTypes.includes(hairType),
      )
    ) {
      return false;
    }

    if (
      filters.scalpTypes.length > 0 &&
      !filters.scalpTypes.some((scalpType) =>
        product.suitableScalpTypes.includes(scalpType),
      )
    ) {
      return false;
    }

    if (
      filters.concerns.length > 0 &&
      !filters.concerns.some((concern) =>
        product.supportedConcerns.includes(concern),
      )
    ) {
      return false;
    }

    if (
      product.price < filters.minimumPrice ||
      product.price > filters.maximumPrice
    ) {
      return false;
    }

    if (filters.colorSafeOnly && product.isColorSafe !== true) {
      return false;
    }

    if (
      filters.withoutStrongFragrance &&
      product.hasStrongFragrance
    ) {
      return false;
    }

    return true;
  });
}
