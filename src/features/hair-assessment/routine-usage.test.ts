import assert from "node:assert/strict";
import test from "node:test";
import {
  buildRoutineUsagePlans,
  type RoutineUsageSourceItem,
} from "./routine-usage";

function routineItem(
  step: RoutineUsageSourceItem["step"],
  overrides: Partial<RoutineUsageSourceItem> = {},
): RoutineUsageSourceItem {
  return {
    step,
    frequency: "در هر نوبت شست‌وشو",
    usageInstructions: `دستور ${step}`,
    product: {
      id: step,
      name: step,
      brand: { name: "برند" },
    },
    ...overrides,
  };
}

test("shows the explicit order for a regular wash", () => {
  const items = [
    routineItem("CLEANSE"),
    routineItem("CONDITION"),
    routineItem("LEAVE_IN"),
    routineItem("SCALP_CARE"),
  ];
  const plans = buildRoutineUsagePlans(
    items,
    new Set(items.map((item) => item.product.id)),
  );

  assert.equal(plans.length, 1);
  assert.deepEqual(
    plans[0].steps.map((step) => step.step),
    ["CLEANSE", "CONDITION", "SCALP_CARE", "LEAVE_IN"],
  );
  assert.deepEqual(
    plans[0].steps.map((step) => step.order),
    [1, 2, 3, 4],
  );
  assert.equal(plans[0].steps[0].cue, "اول");
  assert.equal(plans[0].steps[1].cue, "بعد از آبکشی شامپو");
  assert.equal(plans[0].steps[3].cue, "در پایان، فقط روی ساقه مو");
});

test("separates a mask day and uses the mask instead of conditioner", () => {
  const items = [
    routineItem("CLEANSE"),
    routineItem("CONDITION"),
    routineItem("TREATMENT", { frequency: "هفته‌ای ۱ تا ۲ بار" }),
    routineItem("LEAVE_IN"),
  ];
  const plans = buildRoutineUsagePlans(
    items,
    new Set(items.map((item) => item.product.id)),
  );

  assert.deepEqual(
    plans.map((plan) => plan.id),
    ["REGULAR_WASH", "TREATMENT_WASH"],
  );
  assert.deepEqual(
    plans[0].steps.map((step) => step.step),
    ["CLEANSE", "CONDITION", "LEAVE_IN"],
  );
  assert.deepEqual(
    plans[1].steps.map((step) => step.step),
    ["CLEANSE", "TREATMENT", "LEAVE_IN"],
  );
  assert.match(plans[1].note ?? "", /جای نرم‌کننده/);
  assert.equal(plans[1].frequency, "هفته‌ای ۱ تا ۲ بار");
});

test("updates the guide from the selected products only", () => {
  const items = [routineItem("CLEANSE"), routineItem("CONDITION")];
  const plans = buildRoutineUsagePlans(items, new Set(["CONDITION"]));

  assert.deepEqual(
    plans[0].steps.map((step) => step.step),
    ["CONDITION"],
  );
  assert.equal(plans[0].steps[0].cue, "در حمام، روی موی خیس");
  assert.deepEqual(buildRoutineUsagePlans(items, new Set()), []);
});

test("keeps regular and mask-day guidance when conditioner is not selected", () => {
  const items = [
    routineItem("CLEANSE"),
    routineItem("TREATMENT", { frequency: "هفته‌ای یک بار" }),
    routineItem("LEAVE_IN"),
  ];
  const plans = buildRoutineUsagePlans(
    items,
    new Set(items.map((item) => item.product.id)),
  );

  assert.deepEqual(
    plans.map((plan) => plan.id),
    ["REGULAR_WASH", "TREATMENT_WASH"],
  );
  assert.deepEqual(
    plans[0].steps.map((step) => step.step),
    ["CLEANSE", "LEAVE_IN"],
  );
  assert.deepEqual(
    plans[1].steps.map((step) => step.step),
    ["CLEANSE", "TREATMENT", "LEAVE_IN"],
  );
});
