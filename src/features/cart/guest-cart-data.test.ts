import assert from "node:assert/strict";
import test from "node:test";
import {
  addGuestCartProduct,
  getGuestProductIdFromItemKey,
  parseGuestCartCookie,
  serializeGuestCartCookie,
  setGuestCartProductQuantity,
} from "./guest-cart-data";

test("round-trips and normalizes guest cart cookie data", () => {
  const encoded = serializeGuestCartCookie([
    { productId: "product-1", quantity: 2 },
    { productId: "product-1", quantity: 3 },
    { productId: "", quantity: 4 },
  ]);

  assert.deepEqual(parseGuestCartCookie(encoded), [
    { productId: "product-1", quantity: 5 },
  ]);
  assert.deepEqual(parseGuestCartCookie("not-a-cookie"), []);
});

test("updates guest quantities without exceeding cart policy", () => {
  const initial = [{ productId: "product-1", quantity: 98 }];
  assert.deepEqual(addGuestCartProduct(initial, "product-1"), [
    { productId: "product-1", quantity: 99 },
  ]);
  assert.deepEqual(setGuestCartProductQuantity(initial, "product-1", 0), initial);
});

test("extracts only guest cart item keys", () => {
  assert.equal(getGuestProductIdFromItemKey("guest:product-1"), "product-1");
  assert.equal(getGuestProductIdFromItemKey("database-item"), null);
});
