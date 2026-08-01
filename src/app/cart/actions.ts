"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/features/auth/session";
import {
  addProductToGuestCart,
  removeProductFromGuestCart,
  updateGuestCartQuantity,
} from "@/features/cart/guest-cart";
import { getGuestProductIdFromItemKey } from "@/features/cart/guest-cart-data";
import {
  addCatalogProduct,
  assertCatalogProductPurchasable,
  removeItem,
  setQuantity,
} from "@/features/cart/repository";

const productSchema = z.object({
  productId: z.string().min(1),
});

const cartItemSchema = z.object({
  cartItemId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99),
});

const removeItemSchema = z.object({
  cartItemId: z.string().min(1),
});

export type AddToCartActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function addProductToCart(
  _previousState: AddToCartActionState,
  formData: FormData,
): Promise<AddToCartActionState> {
  const parsed = productSchema.safeParse({
    productId: formData.get("productId"),
  });

  if (!parsed.success) {
    return { status: "error", message: "این محصول معتبر نیست." };
  }

  const user = await getCurrentUser();

  try {
    if (user) {
      await addCatalogProduct({
        userId: user.id,
        productId: parsed.data.productId,
      });
    } else {
      await assertCatalogProductPurchasable(parsed.data.productId);
      await addProductToGuestCart(parsed.data.productId);
    }
  } catch {
    return {
      status: "error",
      message: "این محصول فعلاً قابل افزودن به سبد نیست.",
    };
  }

  revalidateCartPaths();

  return {
    status: "success",
    message: "محصول به سبد خرید اضافه شد.",
  };
}

export async function updateCartItemQuantity(formData: FormData) {
  const parsed = cartItemSchema.safeParse({
    cartItemId: formData.get("cartItemId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) return;

  const user = await getCurrentUser();
  if (user) {
    await setQuantity({
      userId: user.id,
      cartItemId: parsed.data.cartItemId,
      quantity: parsed.data.quantity,
    });
  } else {
    const productId = getGuestProductIdFromItemKey(parsed.data.cartItemId);
    if (!productId) return;
    await assertCatalogProductPurchasable(productId);
    await updateGuestCartQuantity(productId, parsed.data.quantity);
  }
  revalidateCartPaths();
}

export async function removeCartItem(formData: FormData) {
  const parsed = removeItemSchema.safeParse({
    cartItemId: formData.get("cartItemId"),
  });
  if (!parsed.success) return;

  const user = await getCurrentUser();
  if (user) {
    await removeItem({
      userId: user.id,
      cartItemId: parsed.data.cartItemId,
    });
  } else {
    const productId = getGuestProductIdFromItemKey(parsed.data.cartItemId);
    if (!productId) return;
    await removeProductFromGuestCart(productId);
  }
  revalidateCartPaths();
}

function revalidateCartPaths() {
  revalidatePath("/cart");
  revalidatePath("/shopping");
  revalidatePath("/hair-products");
  revalidatePath("/", "layout");
}
