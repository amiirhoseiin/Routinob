import assert from "node:assert/strict";
import test from "node:test";
import {
  getCartProductRejectionReason,
  isCartProductPurchasable,
  isValidCartQuantity,
  type CartProductPolicyInput,
} from "./policy";

const purchasableProduct = {
  isActive: true,
  price: 250_000,
  availability: "IN_STOCK",
  requiresProfessionalReview: false,
  brandIsActive: true,
  categoryIsActive: true,
} satisfies CartProductPolicyInput;

test("accepts currently purchasable products with in-stock or limited availability", () => {
  assert.equal(isCartProductPurchasable(purchasableProduct), true);
  assert.equal(
    isCartProductPurchasable({
      ...purchasableProduct,
      availability: "LIMITED",
    }),
    true,
  );
});

test("returns a deterministic rejection reason for every hard cart rule", () => {
  const cases: Array<
    [Partial<CartProductPolicyInput>, ReturnType<typeof getCartProductRejectionReason>]
  > = [
    [{ isActive: false }, "PRODUCT_INACTIVE"],
    [{ brandIsActive: false }, "BRAND_INACTIVE"],
    [{ categoryIsActive: false }, "CATEGORY_INACTIVE"],
    [{ price: 0 }, "INVALID_PRICE"],
    [{ price: Number.NaN }, "INVALID_PRICE"],
    [
      { requiresProfessionalReview: true },
      "PROFESSIONAL_REVIEW_REQUIRED",
    ],
    [{ availability: "OUT_OF_STOCK" }, "PRODUCT_UNAVAILABLE"],
    [{ availability: "UNKNOWN" }, "PRODUCT_UNAVAILABLE"],
  ];

  for (const [overrides, expectedReason] of cases) {
    const product = { ...purchasableProduct, ...overrides };
    assert.equal(getCartProductRejectionReason(product), expectedReason);
    assert.equal(isCartProductPurchasable(product), false);
  }
});

test("accepts only whole-number quantities from one through ninety-nine", () => {
  assert.equal(isValidCartQuantity(1), true);
  assert.equal(isValidCartQuantity(99), true);

  for (const quantity of [0, 100, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(isValidCartQuantity(quantity), false);
  }
});
