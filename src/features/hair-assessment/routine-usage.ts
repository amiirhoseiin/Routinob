import type { HairRoutineStep } from "./routine-builder";

export type RoutineUsageSourceItem = {
  step: HairRoutineStep;
  frequency: string;
  usageInstructions: string | null;
  product: {
    id: string;
    name: string;
    brand: { name: string };
  };
};

export type RoutineUsagePlanStep = {
  step: HairRoutineStep;
  order: number;
  cue: string;
  productName: string;
  instructions: string;
};

export type RoutineUsagePlan = {
  id: "REGULAR_WASH" | "TREATMENT_WASH";
  title: string;
  frequency: string;
  note: string | null;
  steps: RoutineUsagePlanStep[];
};

const fallbackInstructions: Record<HairRoutineStep, string> = {
  CLEANSE: "روی مو و پوست سر خیس استفاده کنید و سپس کاملاً آبکشی کنید.",
  CONDITION:
    "روی ساقه و انتهای موی خیس پخش کنید، کمی مکث کنید و سپس آبکشی کنید.",
  TREATMENT:
    "روی ساقه تمیز و مرطوب استفاده کنید، طبق دستور محصول مکث کنید و آبکشی کنید.",
  SCALP_CARE:
    "روی پوست سر تمیز استفاده کنید و درباره آبکشی، دستور همان محصول را ملاک قرار دهید.",
  LEAVE_IN:
    "روی ساقه نم‌دار یا خشک استفاده کنید و فقط در صورت ذکر روی محصول آبکشی کنید.",
};

function getCue(
  step: HairRoutineStep,
  context: {
    hasCleanser: boolean;
    hasRinseOutCare: boolean;
    hasScalpCare: boolean;
  },
) {
  switch (step) {
    case "CLEANSE":
      return "اول";
    case "CONDITION":
      return context.hasCleanser
        ? "بعد از آبکشی شامپو"
        : "در حمام، روی موی خیس";
    case "TREATMENT":
      return context.hasCleanser
        ? "بعد از آبکشی شامپو"
        : "روی موی تمیز و مرطوب";
    case "SCALP_CARE":
      return context.hasCleanser || context.hasRinseOutCare
        ? "بعد از پایان حمام، روی پوست سر تمیز"
        : "روی پوست سر تمیز";
    case "LEAVE_IN":
      if (context.hasScalpCare) {
        return "در پایان، فقط روی ساقه مو";
      }
      return context.hasCleanser || context.hasRinseOutCare
        ? "در پایان، پس از گرفتن آب اضافی مو"
        : "روی ساقه نم‌دار یا خشک";
  }
}

function buildPlanSteps(
  selectedByStep: Map<HairRoutineStep, RoutineUsageSourceItem>,
  rinseOutStep: "CONDITION" | "TREATMENT" | null,
) {
  const orderedItems = [
    selectedByStep.get("CLEANSE"),
    rinseOutStep ? selectedByStep.get(rinseOutStep) : undefined,
    selectedByStep.get("SCALP_CARE"),
    selectedByStep.get("LEAVE_IN"),
  ].filter((item): item is RoutineUsageSourceItem => Boolean(item));
  const context = {
    hasCleanser: selectedByStep.has("CLEANSE"),
    hasRinseOutCare: rinseOutStep !== null && selectedByStep.has(rinseOutStep),
    hasScalpCare: selectedByStep.has("SCALP_CARE"),
  };

  return orderedItems.map((item, index) => ({
    step: item.step,
    order: index + 1,
    cue: getCue(item.step, context),
    productName: `${item.product.brand.name} · ${item.product.name}`,
    instructions:
      item.usageInstructions?.trim() || fallbackInstructions[item.step],
  }));
}

export function buildRoutineUsagePlans(
  items: RoutineUsageSourceItem[],
  selectedProductIds: ReadonlySet<string>,
): RoutineUsagePlan[] {
  const selectedByStep = new Map<HairRoutineStep, RoutineUsageSourceItem>();

  for (const item of items) {
    if (selectedProductIds.has(item.product.id)) {
      selectedByStep.set(item.step, item);
    }
  }

  if (selectedByStep.size === 0) return [];

  const hasConditioner = selectedByStep.has("CONDITION");
  const hasTreatment = selectedByStep.has("TREATMENT");
  const plans: RoutineUsagePlan[] = [];

  plans.push({
    id: "REGULAR_WASH",
    title:
      selectedByStep.has("CLEANSE") || hasConditioner
        ? "نوبت معمول شست‌وشو"
        : "مراقبت پس از حمام",
    frequency:
      selectedByStep.get("CONDITION")?.frequency ??
      selectedByStep.get("CLEANSE")?.frequency ??
      "طبق دفعات مصرف محصولات انتخاب‌شده",
    note: hasTreatment ? "در این نوبت از ماسک مو استفاده نکنید." : null,
    steps: buildPlanSteps(
      selectedByStep,
      hasConditioner ? "CONDITION" : null,
    ),
  });

  if (hasTreatment) {
    const treatment = selectedByStep.get("TREATMENT")!;

    plans.push({
      id: "TREATMENT_WASH",
      title: "نوبت ماسک مو",
      frequency: treatment.frequency,
      note: hasConditioner
        ? "در این نوبت ماسک جای نرم‌کننده است؛ این دو را پشت سر هم استفاده نکنید."
        : "ماسک را پس از شامپو و پیش از محصولات بدون آبکشی استفاده کنید.",
      steps: buildPlanSteps(selectedByStep, "TREATMENT"),
    });
  }

  return plans.filter((plan) => plan.steps.length > 0);
}
