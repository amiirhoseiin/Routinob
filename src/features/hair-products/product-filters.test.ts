import assert from "node:assert/strict";
import test from "node:test";
import {
  filterHairProducts,
  type HairProductFilters,
  type StorefrontHairProduct,
} from "./product-filters";

const products: StorefrontHairProduct[] = [
  {
    id: "shampoo",
    name: "شامپو ملایم",
    shortDescription: null,
    price: 300_000,
    suitableHairTypes: ["STRAIGHT", "WAVY"],
    suitableScalpTypes: ["OILY"],
    supportedConcerns: ["DANDRUFF"],
    isColorSafe: false,
    hasStrongFragrance: false,
    category: { name: "شامپو", slug: "shampoo" },
    brand: { name: "برند الف", slug: "brand-a" },
  },
  {
    id: "mask",
    name: "ماسک ترمیم‌کننده",
    shortDescription: null,
    price: 600_000,
    suitableHairTypes: ["CURLY"],
    suitableScalpTypes: ["DRY", "NORMAL"],
    supportedConcerns: ["DAMAGE", "DRYNESS"],
    isColorSafe: true,
    hasStrongFragrance: true,
    category: { name: "ماسک مو", slug: "hair-mask" },
    brand: { name: "برند ب", slug: "brand-b" },
  },
];

const allProductsFilters: HairProductFilters = {
  categorySlugs: [],
  brandSlugs: [],
  hairTypes: [],
  scalpTypes: [],
  concerns: [],
  minimumPrice: 0,
  maximumPrice: 1_000_000,
  colorSafeOnly: false,
  withoutStrongFragrance: false,
};

test("returns every product when no optional filter is selected", () => {
  assert.deepEqual(
    filterHairProducts(products, allProductsFilters).map(
      (product) => product.id,
    ),
    ["shampoo", "mask"],
  );
});

test("combines filter groups with AND", () => {
  const result = filterHairProducts(products, {
    ...allProductsFilters,
    categorySlugs: ["hair-mask"],
    hairTypes: ["CURLY"],
    concerns: ["DAMAGE"],
    minimumPrice: 500_000,
    maximumPrice: 700_000,
    colorSafeOnly: true,
  });

  assert.deepEqual(result.map((product) => product.id), ["mask"]);
});

test("matches any checked value inside the same filter group", () => {
  const result = filterHairProducts(products, {
    ...allProductsFilters,
    hairTypes: ["STRAIGHT", "CURLY"],
  });

  assert.deepEqual(
    result.map((product) => product.id),
    ["shampoo", "mask"],
  );
});

test("excludes strong fragrance products when requested", () => {
  const result = filterHairProducts(products, {
    ...allProductsFilters,
    withoutStrongFragrance: true,
  });

  assert.deepEqual(result.map((product) => product.id), ["shampoo"]);
});
