"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  addProductToCart,
  type AddToCartActionState,
} from "@/app/cart/actions";
import { ShoppingBagIcon } from "./icons";

const initialState: AddToCartActionState = {
  status: "idle",
  message: "",
};

export function AddToCartButton({
  productId,
  disabled = false,
  compact = false,
}: {
  productId: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState(
    addProductToCart,
    initialState,
  );

  return (
    <div className={compact ? "min-w-0" : "w-full sm:w-auto"}>
      <form action={action}>
        <input type="hidden" name="productId" value={productId} />
        <button
          type="submit"
          disabled={disabled || pending}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] font-black text-white shadow-[0_8px_22px_rgba(23,100,94,0.16)] transition hover:-translate-y-px hover:bg-[var(--brand-950)] disabled:cursor-not-allowed disabled:bg-[var(--muted)] disabled:opacity-60 ${
            compact ? "size-11 px-0" : "w-full px-5 text-xs sm:w-auto"
          }`}
          aria-label={compact ? "افزودن به سبد خرید" : undefined}
        >
          <ShoppingBagIcon className="size-4" />
          {!compact &&
            (disabled
              ? "فعلاً قابل خرید نیست"
              : pending
                ? "در حال افزودن…"
                : "افزودن به سبد")}
        </button>
      </form>

      {state.status !== "idle" && (
        <p
          role="status"
          className={`mt-2 text-[0.62rem] leading-5 ${
            state.status === "success"
              ? "text-[var(--sage-700)]"
              : "text-amber-800"
          }`}
        >
          {state.message}{" "}
          {state.status === "success" && (
            <Link href="/cart" className="font-black underline underline-offset-2">
              دیدن سبد
            </Link>
          )}
          {state.status === "signed-out" && (
            <Link
              href="/account/sign-in?next=/cart"
              className="font-black underline underline-offset-2"
            >
              ورود
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
