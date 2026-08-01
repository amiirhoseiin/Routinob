import type {
  HairType,
  PrimaryConcern,
  ScalpType,
} from "../hair-assessment/types";
import type {
  ProductAvailability,
  ProductClaim,
  ProductSizeUnit,
} from "./catalog-types";
import { PRODUCT_CLAIM_SEARCH_TERMS } from "./catalog-types";

export type StorefrontHairProduct = {
  id: string;
  slug: string;
  name: string;
  englishName: string | null;
  aliases: string[];
  shortDescription: string | null;
  price: number;
  priceConfidence: "VERIFIED" | "ESTIMATED";
  priceCheckedAt: Date | string | null;
  sizeValue: number | string | null;
  sizeUnit: ProductSizeUnit | null;
  keyIngredients: string[];
  benefits: string[];
  claims: ProductClaim[];
  availability: ProductAvailability;
  requiresProfessionalReview: boolean;
  applicationArea: "UNKNOWN" | "SCALP" | "LENGTHS" | "BOTH";
  images: { url: string; altText: string | null }[];
  suitableHairTypes: HairType[];
  suitableScalpTypes: ScalpType[];
  supportedConcerns: PrimaryConcern[];
  isColorSafe: boolean | null;
  hasStrongFragrance: boolean | null;
  category: { name: string; slug: string };
  brand: { name: string; slug: string };
};

export type HairProductFilters = {
  query: string;
  categorySlugs: string[];
  brandSlugs: string[];
  hairTypes: HairType[];
  scalpTypes: ScalpType[];
  concerns: PrimaryConcern[];
  minimumPrice: number;
  maximumPrice: number;
  colorSafeOnly: boolean;
  withoutStrongFragrance: boolean;
  claims: ProductClaim[];
  availableOnly: boolean;
};

export function filterHairProducts(
  products: StorefrontHairProduct[],
  filters: HairProductFilters,
) {
  return products.filter((product) => {
    const query = normalizeSearchText(filters.query);
    if (query) {
      const searchText = normalizeSearchText(
        [
          product.name,
          product.englishName,
          ...product.aliases,
          product.shortDescription,
          product.brand.name,
          product.category.name,
          ...product.keyIngredients,
          ...product.benefits,
          ...product.claims.map(
            (claim) => PRODUCT_CLAIM_SEARCH_TERMS[claim],
          ),
        ]
          .filter(Boolean)
          .join(" "),
      );
      if (
        query
          .split(" ")
          .some((term) => !searchText.includes(term))
      ) {
        return false;
      }
    }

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
      product.applicationArea !== "LENGTHS" &&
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
      product.hasStrongFragrance !== false
    ) {
      return false;
    }

    if (
      filters.claims.length > 0 &&
      !filters.claims.every((claim) => product.claims.includes(claim))
    ) {
      return false;
    }

    if (
      filters.availableOnly &&
      !["IN_STOCK", "LIMITED"].includes(product.availability)
    ) {
      return false;
    }

    return true;
  });
}

export function normalizeSearchText(value: string) {
  return value
    .toLocaleLowerCase("fa")
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/[\u200C\u200D]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}
