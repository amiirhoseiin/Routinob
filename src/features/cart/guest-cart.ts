import "server-only";

import { cookies } from "next/headers";
import {
  addGuestCartProduct,
  parseGuestCartCookie,
  removeGuestCartProduct,
  serializeGuestCartCookie,
  setGuestCartProductQuantity,
  type GuestCartItem,
} from "./guest-cart-data";
import { mergeGuestCartIntoUserCart } from "./repository";

const GUEST_CART_COOKIE_NAME = "routinob_guest_cart";
const GUEST_CART_DURATION_SECONDS = 30 * 24 * 60 * 60;

export async function getGuestCart() {
  const cookieStore = await cookies();
  return parseGuestCartCookie(cookieStore.get(GUEST_CART_COOKIE_NAME)?.value);
}

export async function getGuestCartQuantity() {
  const items = await getGuestCart();
  return items.reduce((total, item) => total + item.quantity, 0);
}

export async function addProductToGuestCart(productId: string, quantity = 1) {
  const items = await getGuestCart();
  await writeGuestCart(addGuestCartProduct(items, productId, quantity));
}

export async function updateGuestCartQuantity(
  productId: string,
  quantity: number,
) {
  const items = await getGuestCart();
  await writeGuestCart(setGuestCartProductQuantity(items, productId, quantity));
}

export async function removeProductFromGuestCart(productId: string) {
  const items = await getGuestCart();
  await writeGuestCart(removeGuestCartProduct(items, productId));
}

export async function mergeGuestCartForUser(userId: string) {
  const items = await getGuestCart();
  if (items.length === 0) return { mergedItemCount: 0, rejectedProductIds: [] };

  const result = await mergeGuestCartIntoUserCart({ userId, items });
  await writeGuestCart([]);
  return result;
}

async function writeGuestCart(items: GuestCartItem[]) {
  const cookieStore = await cookies();

  if (items.length === 0) {
    cookieStore.delete(GUEST_CART_COOKIE_NAME);
    return;
  }

  cookieStore.set(GUEST_CART_COOKIE_NAME, serializeGuestCartCookie(items), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GUEST_CART_DURATION_SECONDS,
  });
}
