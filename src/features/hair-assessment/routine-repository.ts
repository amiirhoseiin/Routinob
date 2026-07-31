import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  rankRoutineStepAlternatives,
  type BuiltHairRoutine,
  type RoutineCandidateProduct,
} from "./routine-builder";
import type { AssessmentAnswers } from "./types";

const SERIALIZABLE_TRANSACTION_ATTEMPTS = 3;

export type HairRoutineReplacementErrorCode =
  | "NOT_FOUND"
  | "STALE_ITEM"
  | "ARCHIVED_ROUTINE"
  | "PURCHASED_ITEM"
  | "SAME_PRODUCT"
  | "DUPLICATE_PRODUCT"
  | "INELIGIBLE_PRODUCT";

export class HairRoutineReplacementError extends Error {
  constructor(public readonly code: HairRoutineReplacementErrorCode) {
    super(code);
    this.name = "HairRoutineReplacementError";
  }
}

type SaveHairRoutineSelectionInput<T extends RoutineCandidateProduct> = {
  assessmentId: string;
  careProfileId: string | null;
  title: string;
  routine: BuiltHairRoutine<T>;
  selectedProductIds: string[];
};

export type ReplaceHairRoutineItemInput = {
  assessmentId: string;
  ownerUserId: string;
  routineItemId: string;
  expectedCurrentProductId: string;
  replacementProductId: string;
};

async function runSerializableTransaction<T>(
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  for (
    let attempt = 1;
    attempt <= SERIALIZABLE_TRANSACTION_ATTEMPTS;
    attempt++
  ) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      const canRetry =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034" &&
        attempt < SERIALIZABLE_TRANSACTION_ATTEMPTS;

      if (!canRetry) throw error;
    }
  }

  throw new Error("Serializable transaction retry limit reached.");
}

export async function recalculateHairRoutinePriceSnapshots(
  tx: Prisma.TransactionClient,
  routineId: string,
) {
  const items = await tx.hairRoutineItem.findMany({
    where: { routineId },
    select: {
      isSelected: true,
      priceSnapshot: true,
    },
  });
  const zero = new Prisma.Decimal(0);
  const totalPriceSnapshot = items.reduce(
    (total, item) => total.plus(item.priceSnapshot),
    zero,
  );
  const selectedTotalPriceSnapshot = items.reduce(
    (total, item) =>
      item.isSelected ? total.plus(item.priceSnapshot) : total,
    zero,
  );

  return tx.hairRoutine.update({
    where: { id: routineId },
    data: {
      totalPriceSnapshot,
      selectedTotalPriceSnapshot,
    },
  });
}

export function getSavedHairRoutine(assessmentId: string) {
  return prisma.hairRoutine.findUnique({
    where: { assessmentId },
    include: {
      items: {
        orderBy: [{ position: "asc" }, { id: "asc" }],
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

export async function saveHairRoutineSelectionWithClient<
  T extends RoutineCandidateProduct,
>(
  tx: Prisma.TransactionClient,
  input: SaveHairRoutineSelectionInput<T>,
) {
  const requestedProductIds = new Set(input.selectedProductIds);
  const existing = await tx.hairRoutine.findUnique({
    where: { assessmentId: input.assessmentId },
    select: { id: true },
  });

  if (existing) {
    await tx.hairRoutineItem.updateMany({
      where: { routineId: existing.id },
      data: { isSelected: false },
    });

    if (requestedProductIds.size > 0) {
      await tx.hairRoutineItem.updateMany({
        where: {
          routineId: existing.id,
          productId: { in: [...requestedProductIds] },
        },
        data: { isSelected: true },
      });
    }

    return recalculateHairRoutinePriceSnapshots(tx, existing.id);
  }

  const selectedItems = input.routine.items.filter((item) =>
    requestedProductIds.has(item.product.id),
  );

  return tx.hairRoutine.create({
    data: {
      assessmentId: input.assessmentId,
      careProfileId: input.careProfileId,
      title: input.title,
      builderVersion: input.routine.version,
      totalPriceSnapshot: input.routine.totalPrice,
      selectedTotalPriceSnapshot: selectedItems.reduce(
        (total, item) => total + item.product.price,
        0,
      ),
      items: {
        create: input.routine.items.map((item) => ({
          step: item.step,
          position: item.position,
          title: item.title,
          role: item.role,
          frequency: item.frequency,
          isRequired: item.isRequired,
          isSelected: requestedProductIds.has(item.product.id),
          priceSnapshot: item.product.price,
          explanation: item.explanation,
          recommendationWarnings: item.warnings,
          usageInstructions: item.product.usageInstructions ?? null,
          productId: item.product.id,
        })),
      },
    },
  });
}

export function saveHairRoutineSelection<T extends RoutineCandidateProduct>(
  input: SaveHairRoutineSelectionInput<T>,
) {
  return runSerializableTransaction((tx) =>
    saveHairRoutineSelectionWithClient(tx, input),
  );
}

export function replaceHairRoutineItem(input: ReplaceHairRoutineItemInput) {
  return runSerializableTransaction(async (tx) => {
    const item = await tx.hairRoutineItem.findFirst({
      where: {
        id: input.routineItemId,
        routine: {
          assessmentId: input.assessmentId,
          assessment: {
            careProfile: {
              userId: input.ownerUserId,
            },
          },
        },
      },
      include: {
        routine: {
          include: {
            assessment: true,
            items: {
              select: {
                id: true,
                productId: true,
              },
            },
          },
        },
      },
    });

    if (!item) {
      throw new HairRoutineReplacementError("NOT_FOUND");
    }
    if (item.productId !== input.expectedCurrentProductId) {
      throw new HairRoutineReplacementError("STALE_ITEM");
    }
    if (item.routine.status === "ARCHIVED") {
      throw new HairRoutineReplacementError("ARCHIVED_ROUTINE");
    }
    if (item.isPurchased) {
      throw new HairRoutineReplacementError("PURCHASED_ITEM");
    }
    if (input.replacementProductId === item.productId) {
      throw new HairRoutineReplacementError("SAME_PRODUCT");
    }
    if (
      item.routine.items.some(
        (routineItem) =>
          routineItem.id !== item.id &&
          routineItem.productId === input.replacementProductId,
      )
    ) {
      throw new HairRoutineReplacementError("DUPLICATE_PRODUCT");
    }

    const candidate = await tx.product.findFirst({
      where: {
        id: input.replacementProductId,
        isActive: true,
        price: { gt: 0 },
        availability: { in: ["IN_STOCK", "LIMITED"] },
        requiresProfessionalReview: false,
        brand: { isActive: true },
        category: { isActive: true },
      },
      include: {
        category: true,
      },
    });

    if (!candidate) {
      throw new HairRoutineReplacementError("INELIGIBLE_PRODUCT");
    }

    const assessment = item.routine.assessment;
    const assessmentAnswers: AssessmentAnswers = {
      hairType: assessment.hairType,
      scalpType: assessment.scalpType,
      primaryConcern: assessment.primaryConcern,
      isColorTreated: assessment.isColorTreated,
      fragrancePreference: assessment.fragrancePreference,
      budgetMaximum: Number(assessment.budgetMaximum),
      assessmentVersion: assessment.assessmentVersion,
      secondaryConcerns: assessment.secondaryConcerns,
      isBleached: assessment.isBleached,
      heatStylingFrequency: assessment.heatStylingFrequency,
      scalpSymptoms: assessment.scalpSymptoms,
      hairLossPattern: assessment.hairLossPattern,
      specialConsiderations: assessment.specialConsiderations,
      safetySignals: assessment.safetySignals,
      requiresProfessionalReview: assessment.requiresProfessionalReview,
      professionalReviewReason: assessment.professionalReviewReason,
      requiresIngredientReview: assessment.requiresIngredientReview,
    };
    const candidateProduct: RoutineCandidateProduct = {
      id: candidate.id,
      name: candidate.name,
      price: Number(candidate.price),
      suitableHairTypes: candidate.suitableHairTypes,
      suitableScalpTypes: candidate.suitableScalpTypes,
      supportedConcerns: candidate.supportedConcerns,
      isColorSafe: candidate.isColorSafe,
      hasStrongFragrance: candidate.hasStrongFragrance,
      applicationArea: candidate.applicationArea,
      category: {
        slug: candidate.category.slug,
        name: candidate.category.name,
      },
      usageInstructions: candidate.usageInstructions,
    };
    const otherProductIds = new Set(
      item.routine.items
        .filter((routineItem) => routineItem.id !== item.id)
        .map((routineItem) => routineItem.productId),
    );
    const replacement = rankRoutineStepAlternatives(
      [candidateProduct],
      assessmentAnswers,
      item.step,
      item.productId,
      otherProductIds,
      1,
    )[0];

    if (!replacement) {
      throw new HairRoutineReplacementError("INELIGIBLE_PRODUCT");
    }

    const updated = await tx.hairRoutineItem.updateMany({
      where: {
        id: item.id,
        routineId: item.routineId,
        productId: input.expectedCurrentProductId,
      },
      data: {
        productId: replacement.product.id,
        priceSnapshot: candidate.price,
        explanation: replacement.explanation,
        recommendationWarnings: replacement.warnings,
        usageInstructions: replacement.product.usageInstructions ?? null,
      },
    });

    if (updated.count !== 1) {
      throw new HairRoutineReplacementError("STALE_ITEM");
    }

    return recalculateHairRoutinePriceSnapshots(tx, item.routineId);
  });
}
