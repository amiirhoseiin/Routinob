import type { ProductAvailability } from "@/features/hair-products/catalog-types";

export const CART_QUANTITY_MINIMUM = 1;
export const CART_QUANTITY_MAXIMUM = 99;

export type CartProductPolicyInput = {
  isActive: boolean;
  price: number;
  availability: ProductAvailability;
  requiresProfessionalReview: boolean;
  brandIsActive: boolean;
  categoryIsActive: boolean;
};

export type CartProductRejectionReason =
  | "PRODUCT_INACTIVE"
  | "BRAND_INACTIVE"
  | "CATEGORY_INACTIVE"
  | "INVALID_PRICE"
  | "PROFESSIONAL_REVIEW_REQUIRED"
  | "PRODUCT_UNAVAILABLE";

export function getCartProductRejectionReason(
  product: CartProductPolicyInput,
): CartProductRejectionReason | null {
  if (!product.isActive) return "PRODUCT_INACTIVE";
  if (!product.brandIsActive) return "BRAND_INACTIVE";
  if (!product.categoryIsActive) return "CATEGORY_INACTIVE";
  if (!Number.isFinite(product.price) || product.price <= 0) {
    return "INVALID_PRICE";
  }
  if (product.requiresProfessionalReview) {
    return "PROFESSIONAL_REVIEW_REQUIRED";
  }
  if (
    product.availability !== "IN_STOCK" &&
    product.availability !== "LIMITED"
  ) {
    return "PRODUCT_UNAVAILABLE";
  }

  return null;
}

export function isCartProductPurchasable(product: CartProductPolicyInput) {
  return getCartProductRejectionReason(product) === null;
}

export function isValidCartQuantity(quantity: number) {
  return (
    Number.isInteger(quantity) &&
    quantity >= CART_QUANTITY_MINIMUM &&
    quantity <= CART_QUANTITY_MAXIMUM
  );
}
