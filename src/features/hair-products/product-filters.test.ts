import assert from "node:assert/strict";
import test from "node:test";
import {
  filterHairProducts,
  normalizeSearchText,
  type HairProductFilters,
  type StorefrontHairProduct,
} from "./product-filters";

const products: StorefrontHairProduct[] = [
  {
    id: "shampoo",
    slug: "gentle-shampoo",
    name: "شامپو ملایم",
    englishName: "Gentle Anti Dandruff Shampoo",
    aliases: ["شامپوي ضدشوره"],
    shortDescription: null,
    price: 300_000,
    priceConfidence: "VERIFIED",
    priceCheckedAt: "2026-07-30T00:00:00.000Z",
    sizeValue: 200,
    sizeUnit: "ML",
    keyIngredients: ["زینک پیریتیون", "Zinc Pyrithione"],
    benefits: ["کنترل شوره پوست سر"],
    claims: ["SULFATE_FREE", "FRAGRANCE_FREE"],
    availability: "IN_STOCK",
    requiresProfessionalReview: false,
    applicationArea: "SCALP",
    images: [{ url: "/products/shampoo.webp", altText: "شامپو" }],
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
    slug: "repair-mask",
    name: "ماسک ترمیم‌کننده",
    englishName: "Repair Mask",
    aliases: ["ماسک کراتین"],
    shortDescription: null,
    price: 600_000,
    priceConfidence: "ESTIMATED",
    priceCheckedAt: null,
    sizeValue: 200,
    sizeUnit: "ML",
    keyIngredients: ["کراتین"],
    benefits: ["ترمیم ساقه آسیب دیده"],
    claims: ["PARABEN_FREE"],
    availability: "LIMITED",
    requiresProfessionalReview: false,
    applicationArea: "LENGTHS",
    images: [{ url: "/products/mask.webp", altText: "ماسک" }],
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
  query: "",
  categorySlugs: [],
  brandSlugs: [],
  hairTypes: [],
  scalpTypes: [],
  concerns: [],
  minimumPrice: 0,
  maximumPrice: 1_000_000,
  colorSafeOnly: false,
  withoutStrongFragrance: false,
  claims: [],
  availableOnly: false,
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
  const result = filterHairProducts(
    [
      ...products,
      {
        ...products[0],
        id: "unknown-fragrance",
        hasStrongFragrance: null,
      },
    ],
    {
      ...allProductsFilters,
      withoutStrongFragrance: true,
    },
  );

  assert.deepEqual(result.map((product) => product.id), ["shampoo"]);
});

test("normalizes Arabic letters, half-space, and diacritics in Persian search", () => {
  assert.equal(
    normalizeSearchText("شامپويِ ضد\u200Cشوره"),
    "شامپوی ضد شوره",
  );
  const result = filterHairProducts(products, {
    ...allProductsFilters,
    query: "شامپوي ضد\u200Cشوره",
  });

  assert.deepEqual(result.map((product) => product.id), ["shampoo"]);
});

test("searches English names, ingredients, and benefits with all query tokens", () => {
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      query: "Gentle Zinc",
    }).map((product) => product.id),
    ["shampoo"],
  );
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      query: "ترمیم کراتین",
    }).map((product) => product.id),
    ["mask"],
  );
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      query: "شامپو بدون سولفات",
    }).map((product) => product.id),
    ["shampoo"],
  );
});

test("requires every selected product claim", () => {
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      claims: ["SULFATE_FREE", "FRAGRANCE_FREE"],
    }).map((product) => product.id),
    ["shampoo"],
  );
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      claims: ["SULFATE_FREE", "PARABEN_FREE"],
    }),
    [],
  );
});

test("keeps only available or limited products when requested", () => {
  const unavailable = {
    ...products[0],
    id: "unavailable",
    availability: "OUT_OF_STOCK" as const,
  };

  assert.deepEqual(
    filterHairProducts([...products, unavailable], {
      ...allProductsFilters,
      availableOnly: true,
    }).map((product) => product.id),
    ["shampoo", "mask"],
  );
});

test("does not reject a lengths-only product by scalp type", () => {
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      scalpTypes: ["OILY"],
      hairTypes: ["CURLY"],
    }).map((product) => product.id),
    ["mask"],
  );
});

test("price boundaries are inclusive", () => {
  assert.deepEqual(
    filterHairProducts(products, {
      ...allProductsFilters,
      minimumPrice: 300_000,
      maximumPrice: 600_000,
    }).map((product) => product.id),
    ["shampoo", "mask"],
  );
});
