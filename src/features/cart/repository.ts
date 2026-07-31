import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  CART_QUANTITY_MAXIMUM,
  getCartProductRejectionReason,
  isValidCartQuantity,
  type CartProductRejectionReason,
} from "./policy";

const cartProductPolicySelect = {
  id: true,
  name: true,
  isActive: true,
  price: true,
  availability: true,
  requiresProfessionalReview: true,
  brand: { select: { isActive: true } },
  category: { select: { isActive: true } },
} satisfies Prisma.ProductSelect;

const cartItemMutationSelect = {
  id: true,
  cartId: true,
  productId: true,
  quantity: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CartItemSelect;

type CartPolicyProduct = Prisma.ProductGetPayload<{
  select: typeof cartProductPolicySelect;
}>;

export type CartRepositoryErrorCode =
  | "INVALID_INPUT"
  | "INVALID_QUANTITY"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_NOT_PURCHASABLE"
  | "ROUTINE_NOT_FOUND"
  | "ROUTINE_NOT_PURCHASABLE"
  | "ROUTINE_HAS_NO_SELECTED_ITEMS"
  | "CART_ITEM_NOT_FOUND";

export class CartRepositoryError extends Error {
  readonly code: CartRepositoryErrorCode;
  readonly productId?: string;
  readonly productRejectionReason?: CartProductRejectionReason;

  constructor(
    code: CartRepositoryErrorCode,
    message: string,
    details: {
      productId?: string;
      productRejectionReason?: CartProductRejectionReason;
    } = {},
  ) {
    super(message);
    this.name = "CartRepositoryError";
    this.code = code;
    this.productId = details.productId;
    this.productRejectionReason = details.productRejectionReason;
  }
}

export function getCartForUser(userId: string) {
  assertIdentifier(userId, "userId");

  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        include: {
          product: {
            include: {
              brand: true,
              category: true,
              images: {
                orderBy: [{ isPrimary: "desc" }, { position: "asc" }],
                take: 1,
              },
            },
          },
        },
      },
    },
  });
}

export async function getCartQuantityForUser(userId: string) {
  assertIdentifier(userId, "userId");

  const result = await prisma.cartItem.aggregate({
    where: { cart: { userId } },
    _sum: { quantity: true },
  });

  return result._sum.quantity ?? 0;
}

export function addCatalogProduct(input: {
  userId: string;
  productId: string;
  quantity?: number;
}) {
  assertIdentifier(input.userId, "userId");
  assertIdentifier(input.productId, "productId");
  const quantity = input.quantity ?? 1;
  assertQuantity(quantity);

  return runSerializableTransaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: input.productId },
      select: cartProductPolicySelect,
    });

    if (!product) {
      throw new CartRepositoryError(
        "PRODUCT_NOT_FOUND",
        "The requested product does not exist.",
        { productId: input.productId },
      );
    }
    assertProductPurchasable(product);

    const cart = await getOrCreateCart(tx, input.userId);
    const existingItem = await tx.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: product.id,
        },
      },
      select: { id: true, quantity: true },
    });

    if (!existingItem) {
      return tx.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          quantity,
        },
        select: cartItemMutationSelect,
      });
    }

    const nextQuantity = existingItem.quantity + quantity;
    if (nextQuantity > CART_QUANTITY_MAXIMUM) {
      throw new CartRepositoryError(
        "INVALID_QUANTITY",
        `Cart item quantity cannot exceed ${CART_QUANTITY_MAXIMUM}.`,
        { productId: product.id },
      );
    }

    return tx.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: nextQuantity },
      select: cartItemMutationSelect,
    });
  });
}

export function addSavedRoutineItems(input: {
  userId: string;
  assessmentId: string;
}) {
  assertIdentifier(input.userId, "userId");
  assertIdentifier(input.assessmentId, "assessmentId");

  return runSerializableTransaction(async (tx) => {
    const routine = await tx.hairRoutine.findFirst({
      where: {
        assessmentId: input.assessmentId,
        careProfile: { is: { userId: input.userId } },
      },
      select: {
        id: true,
        assessment: {
          select: { requiresProfessionalReview: true },
        },
        items: {
          where: { isSelected: true },
          orderBy: [{ position: "asc" }, { id: "asc" }],
          select: {
            id: true,
            product: { select: cartProductPolicySelect },
          },
        },
      },
    });

    if (!routine) {
      throw new CartRepositoryError(
        "ROUTINE_NOT_FOUND",
        "The requested routine does not belong to the current user.",
      );
    }
    if (routine.assessment.requiresProfessionalReview) {
      throw new CartRepositoryError(
        "ROUTINE_NOT_PURCHASABLE",
        "This routine requires professional review before products can be added to a cart.",
      );
    }
    if (routine.items.length === 0) {
      throw new CartRepositoryError(
        "ROUTINE_HAS_NO_SELECTED_ITEMS",
        "The routine has no selected products to add.",
      );
    }

    const productsById = new Map<string, CartPolicyProduct>();
    for (const item of routine.items) {
      assertProductPurchasable(item.product);
      productsById.set(item.product.id, item.product);
    }

    const cart = await getOrCreateCart(tx, input.userId);
    const created = await tx.cartItem.createMany({
      data: [...productsById.keys()].map((productId) => ({
        cartId: cart.id,
        productId,
        quantity: 1,
      })),
      skipDuplicates: true,
    });

    return {
      cartId: cart.id,
      routineId: routine.id,
      selectedItemCount: routine.items.length,
      distinctProductCount: productsById.size,
      addedItemCount: created.count,
    };
  });
}

export function setQuantity(input: {
  userId: string;
  cartItemId: string;
  quantity: number;
}) {
  assertIdentifier(input.userId, "userId");
  assertIdentifier(input.cartItemId, "cartItemId");
  assertQuantity(input.quantity);

  return runSerializableTransaction(async (tx) => {
    const updated = await tx.cartItem.updateMany({
      where: {
        id: input.cartItemId,
        cart: { userId: input.userId },
      },
      data: { quantity: input.quantity },
    });

    if (updated.count !== 1) {
      throw new CartRepositoryError(
        "CART_ITEM_NOT_FOUND",
        "The requested cart item does not belong to the current user.",
      );
    }

    return tx.cartItem.findUniqueOrThrow({
      where: { id: input.cartItemId },
      select: cartItemMutationSelect,
    });
  });
}

export async function removeItem(input: {
  userId: string;
  cartItemId: string;
}) {
  assertIdentifier(input.userId, "userId");
  assertIdentifier(input.cartItemId, "cartItemId");

  const removed = await prisma.cartItem.deleteMany({
    where: {
      id: input.cartItemId,
      cart: { userId: input.userId },
    },
  });

  if (removed.count !== 1) {
    throw new CartRepositoryError(
      "CART_ITEM_NOT_FOUND",
      "The requested cart item does not belong to the current user.",
    );
  }

  return { removedItemId: input.cartItemId };
}

function assertIdentifier(value: string, fieldName: string) {
  if (!value.trim()) {
    throw new CartRepositoryError(
      "INVALID_INPUT",
      `${fieldName} must not be empty.`,
    );
  }
}

function assertQuantity(quantity: number) {
  if (!isValidCartQuantity(quantity)) {
    throw new CartRepositoryError(
      "INVALID_QUANTITY",
      "Cart item quantity must be a whole number from 1 through 99.",
    );
  }
}

function assertProductPurchasable(product: CartPolicyProduct) {
  const productRejectionReason = getCartProductRejectionReason({
    isActive: product.isActive,
    price: Number(product.price),
    availability: product.availability,
    requiresProfessionalReview: product.requiresProfessionalReview,
    brandIsActive: product.brand.isActive,
    categoryIsActive: product.category.isActive,
  });

  if (productRejectionReason) {
    throw new CartRepositoryError(
      "PRODUCT_NOT_PURCHASABLE",
      `Product ${product.name} is not currently purchasable.`,
      { productId: product.id, productRejectionReason },
    );
  }
}

function getOrCreateCart(tx: Prisma.TransactionClient, userId: string) {
  return tx.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    select: { id: true },
  });
}

async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  const maximumAttempts = 3;

  for (let attempt = 1; attempt <= maximumAttempts; attempt += 1) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: "Serializable",
      });
    } catch (error) {
      const shouldRetry =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034" &&
        attempt < maximumAttempts;

      if (!shouldRetry) throw error;
    }
  }

  throw new Error("Serializable cart transaction retry limit was exhausted.");
}
