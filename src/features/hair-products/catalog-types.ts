export const PRODUCT_CLAIMS = [
  "SULFATE_FREE",
  "PARABEN_FREE",
  "SILICONE_FREE",
  "SALT_FREE",
  "FRAGRANCE_FREE",
  "LEAVE_IN",
  "HEAT_PROTECTION",
  "KERATIN_SAFE",
] as const;

export type ProductClaim = (typeof PRODUCT_CLAIMS)[number];

export const PRODUCT_CLAIM_SEARCH_TERMS: Record<ProductClaim, string> = {
  SULFATE_FREE: "فاقد سولفات بدون سولفات sulfate free",
  PARABEN_FREE: "فاقد پارابن بدون پارابن paraben free",
  SILICONE_FREE: "فاقد سیلیکون بدون سیلیکون silicone free",
  SALT_FREE: "فاقد نمک بدون نمک salt free",
  FRAGRANCE_FREE: "فاقد اسانس فاقد عطر بدون رایحه fragrance free",
  LEAVE_IN: "بدون آبکشی leave in",
  HEAT_PROTECTION: "محافظ حرارت محافظ حرارتی heat protection",
  KERATIN_SAFE: "مناسب موی کراتینه keratin safe",
};

export type ProductAvailability =
  | "IN_STOCK"
  | "LIMITED"
  | "OUT_OF_STOCK"
  | "UNKNOWN";

export type ProductSizeUnit = "ML" | "GRAM" | "COUNT";
