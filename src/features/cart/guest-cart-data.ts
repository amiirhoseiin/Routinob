import {
  CART_QUANTITY_MAXIMUM,
  isValidCartQuantity,
} from "./policy";

export const GUEST_CART_ITEM_LIMIT = 30;
export const GUEST_CART_ITEM_PREFIX = "guest:";

export type GuestCartItem = {
  productId: string;
  quantity: number;
};

type GuestCartPayload = {
  version: 1;
  items: GuestCartItem[];
};

export function parseGuestCartCookie(value: string | undefined): GuestCartItem[] {
  if (!value) return [];

  try {
    const payload = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as unknown;

    if (!isGuestCartPayload(payload)) return [];
    return normalizeGuestCartItems(payload.items);
  } catch {
    return [];
  }
}

export function serializeGuestCartCookie(items: GuestCartItem[]) {
  const payload: GuestCartPayload = {
    version: 1,
    items: normalizeGuestCartItems(items),
  };

  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function normalizeGuestCartItems(items: GuestCartItem[]) {
  const quantities = new Map<string, number>();

  for (const item of items) {
    const productId = item.productId.trim();
    if (!productId || !isValidCartQuantity(item.quantity)) continue;

    const current = quantities.get(productId) ?? 0;
    quantities.set(
      productId,
      Math.min(CART_QUANTITY_MAXIMUM, current + item.quantity),
    );

    if (quantities.size >= GUEST_CART_ITEM_LIMIT) break;
  }

  return [...quantities].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

export function setGuestCartProductQuantity(
  items: GuestCartItem[],
  productId: string,
  quantity: number,
) {
  if (!productId.trim() || !isValidCartQuantity(quantity)) return items;

  const existing = items.find((item) => item.productId === productId);
  if (!existing && items.length >= GUEST_CART_ITEM_LIMIT) return items;

  return normalizeGuestCartItems([
    ...items.filter((item) => item.productId !== productId),
    { productId, quantity },
  ]);
}

export function addGuestCartProduct(
  items: GuestCartItem[],
  productId: string,
  quantity = 1,
) {
  const current = items.find((item) => item.productId === productId)?.quantity ?? 0;
  return setGuestCartProductQuantity(
    items,
    productId,
    Math.min(CART_QUANTITY_MAXIMUM, current + quantity),
  );
}

export function removeGuestCartProduct(items: GuestCartItem[], productId: string) {
  return items.filter((item) => item.productId !== productId);
}

export function getGuestProductIdFromItemKey(itemKey: string) {
  return itemKey.startsWith(GUEST_CART_ITEM_PREFIX)
    ? itemKey.slice(GUEST_CART_ITEM_PREFIX.length).trim() || null
    : null;
}

function isGuestCartPayload(value: unknown): value is GuestCartPayload {
  if (!value || typeof value !== "object") return false;
  const candidate = value as { version?: unknown; items?: unknown };
  if (candidate.version !== 1 || !Array.isArray(candidate.items)) return false;

  return candidate.items.every(
    (item) =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as { productId?: unknown }).productId === "string" &&
      typeof (item as { quantity?: unknown }).quantity === "number",
  );
}
