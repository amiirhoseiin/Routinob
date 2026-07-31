"use client";

import { useActionState, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  SparklesIcon,
} from "@/components/icons";
import {
  submitHairAssessment,
  type AssessmentActionState,
} from "./actions";

type Option = {
  value: string;
  label: string;
  description: string;
};

type ChoiceStep = {
  type: "choice";
  name:
    | "hairType"
    | "scalpType"
    | "primaryConcern"
    | "hasSafetyWarning"
    | "isColorTreated"
    | "requiresIngredientReview"
    | "fragrancePreference";
  eyebrow: string;
  legend: string;
  hint: string;
  options: Option[];
};

type BudgetStep = {
  type: "budget";
  name: "budgetMaximum";
  eyebrow: string;
  legend: string;
  hint: string;
};

export type AssessmentCareProfile = {
  id: string;
  name: string;
  type: "SELF" | "OTHER";
  relationshipLabel: string | null;
  hasHairProfile: boolean;
};

const steps: (ChoiceStep | BudgetStep)[] = [
  {
    type: "choice",
    name: "hairType",
    eyebrow: "شناخت مو",
    legend: "فرم طبیعی موهای شما چطور است؟",
    hint: "حالتی را انتخاب کنید که موهایتان بیشتر روزها بدون حالت‌دهنده دارد.",
    options: [
      {
        value: "STRAIGHT",
        label: "صاف",
        description: "بدون موج مشخص یا حلقه",
      },
      {
        value: "WAVY",
        label: "موج‌دار",
        description: "موج‌های نرم و حالت S",
      },
      {
        value: "CURLY",
        label: "فر",
        description: "حلقه‌ها و فرهای مشخص",
      },
    ],
  },
  {
    type: "choice",
    name: "scalpType",
    eyebrow: "شناخت پوست سر",
    legend: "پوست سر شما معمولاً چه حالتی دارد؟",
    hint: "وضعیت پوست سر را یک روز پس از شست‌وشو در نظر بگیرید.",
    options: [
      {
        value: "DRY",
        label: "خشک",
        description: "احساس کشیدگی یا پوسته‌ریزی خشک",
      },
      {
        value: "NORMAL",
        label: "معمولی",
        description: "نه خیلی خشک و نه زود چرب",
      },
      {
        value: "OILY",
        label: "چرب",
        description: "چربی قابل‌مشاهده در فاصله کوتاه",
      },
    ],
  },
  {
    type: "choice",
    name: "primaryConcern",
    eyebrow: "اولویت مراقبتی",
    legend: "مهم‌ترین دغدغه فعلی موهای شما چیست؟",
    hint:
      "اگر چند دغدغه دارید، مورد مهم‌تر را انتخاب کنید. برای ریزش، تعیین الگو در گفت‌وگوی تطبیقی پیش از پیشنهاد محصول الزامی است.",
    options: [
      {
        value: "FRIZZ",
        label: "وز مو",
        description: "پف‌کردگی و به‌هم‌ریختگی تارها",
      },
      {
        value: "DRYNESS",
        label: "خشکی",
        description: "زبر بودن و کمبود رطوبت",
      },
      {
        value: "DANDRUFF",
        label: "شوره",
        description: "پوسته‌های قابل‌مشاهده پوست سر",
      },
      {
        value: "HAIR_LOSS",
        label: "ریزش مو",
        description: "نیاز به مراقبت حمایتی ریشه",
      },
      {
        value: "DAMAGE",
        label: "آسیب‌دیدگی",
        description: "شکنندگی، موخوره یا آسیب حرارتی",
      },
    ],
  },
  {
    type: "choice",
    name: "hasSafetyWarning",
    eyebrow: "بررسی ایمنی",
    legend: "آیا اکنون یکی از این نشانه‌ها را دارید؟",
    hint:
      "ریزش ناگهانی یا تکه‌ای، درد یا سوزش قابل‌توجه، زخم، خون‌ریزی، ترشح، واکنش شدید به محصول یا بدترشدن سریع علائم.",
    options: [
      {
        value: "false",
        label: "خیر، هیچ‌کدام",
        description: "هیچ‌یک از نشانه‌های هشدار بالا را ندارم",
      },
      {
        value: "true",
        label: "بله، یک یا چند مورد",
        description: "پیشنهاد محصول متوقف و بررسی تخصصی توصیه شود",
      },
    ],
  },
  {
    type: "choice",
    name: "isColorTreated",
    eyebrow: "سابقه مو",
    legend: "موهای شما رنگ یا دکلره شده است؟",
    hint: "این پاسخ کمک می‌کند محصولات ناسازگار با موی رنگ‌شده حذف شوند.",
    options: [
      {
        value: "true",
        label: "بله، رنگ یا دکلره شده",
        description: "محصول باید برای موی رنگ‌شده ایمن باشد",
      },
      {
        value: "false",
        label: "خیر، موی طبیعی دارم",
        description: "محدودیت مخصوص موی رنگ‌شده ندارم",
      },
    ],
  },
  {
    type: "choice",
    name: "requiresIngredientReview",
    eyebrow: "محدودیت‌های کم‌شیوع",
    legend: "آیا بررسی دقیق ترکیبات برای شما ضروری است؟",
    hint:
      "در صورت سابقه واکنش شناخته‌شده به ترکیبات، بارداری یا شیردهی، یا سن کمتر از ۱۲ سال گزینه بله را انتخاب کنید.",
    options: [
      {
        value: "false",
        label: "خیر",
        description: "هیچ‌یک از این شرایط را ندارم",
      },
      {
        value: "true",
        label: "بله",
        description:
          "پیشنهادها با هشدار نمایش داده شوند و ترکیبات پیش از خرید بررسی شود",
      },
    ],
  },
  {
    type: "choice",
    name: "fragrancePreference",
    eyebrow: "ترجیح شخصی",
    legend: "درباره رایحه محصولات چه ترجیحی دارید؟",
    hint: "این گزینه فقط برای حذف محصولاتی با رایحه قوی استفاده می‌شود.",
    options: [
      {
        value: "NO_PREFERENCE",
        label: "ترجیح خاصی ندارم",
        description: "رایحه روی انتخاب من اثر ندارد",
      },
      {
        value: "AVOID_STRONG_FRAGRANCE",
        label: "رایحه قوی را نمی‌پسندم",
        description: "محصولات با رایحه قوی حذف شوند",
      },
    ],
  },
  {
    type: "budget",
    name: "budgetMaximum",
    eyebrow: "بودجه خرید",
    legend: "حداکثر بودجه شما برای هر محصول چقدر است؟",
    hint: "هیچ محصولی با قیمت بیشتر از این مبلغ در نتایج نمایش داده نمی‌شود.",
  },
];

const initialAssessmentState: AssessmentActionState = { message: "" };

export function AssessmentForm({
  profiles = [],
  defaultProfileId,
}: {
  profiles?: AssessmentCareProfile[];
  defaultProfileId?: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitHairAssessment,
    initialAssessmentState,
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedProfileId, setSelectedProfileId] = useState(
    defaultProfileId ??
      profiles.find((profile) => profile.type === "SELF")?.id ??
      profiles[0]?.id ??
      "",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;

  function moveToNextStep() {
    const currentControl = formRef.current?.elements.namedItem(step.name);

    if (
      currentControl instanceof RadioNodeList &&
      !currentControl.value
    ) {
      const firstInput = formRef.current?.querySelector<HTMLInputElement>(
        `input[name="${step.name}"]`,
      );
      firstInput?.reportValidity();
      return;
    }

    if (
      currentControl instanceof HTMLInputElement &&
      !currentControl.reportValidity()
    ) {
      return;
    }

    setCurrentStep((value) => Math.min(value + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function moveToPreviousStep() {
    setCurrentStep((value) => Math.max(value - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <form ref={formRef} action={formAction} className="flex min-h-[32rem] flex-col">
      {profiles.length > 0 && (
        <fieldset className="border-b border-[var(--border)] bg-[var(--brand-50)] px-5 py-5 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.62rem] font-black text-[var(--brand-700)]">
                قبل از شروع
              </p>
              <legend className="mt-1 text-base font-black text-[var(--ink)]">
                این پیشنهادها برای کیه؟
              </legend>
              <p className="mt-1 text-[0.62rem] leading-5 text-[var(--muted)]">
                پاسخ‌ها فقط در پروفایل همین شخص ذخیره می‌شوند.
              </p>
            </div>
            <span className="w-fit rounded-full bg-white px-3 py-1 text-[0.58rem] font-bold text-[var(--sage-700)] shadow-sm">
              قابل تغییر برای هر خرید
            </span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((profile) => (
              <label
                key={profile.id}
                className="flex min-h-16 cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-white p-3 transition has-[:checked]:border-[var(--brand-700)] has-[:checked]:shadow-[0_7px_20px_rgba(23,100,94,0.09)]"
              >
                <input
                  required
                  type="radio"
                  name="careProfileId"
                  value={profile.id}
                  checked={selectedProfileId === profile.id}
                  onChange={() => setSelectedProfileId(profile.id)}
                  className="size-4 accent-[var(--brand-700)]"
                />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-black text-[var(--ink)]">
                    {profile.type === "SELF"
                      ? `برای خودم · ${profile.name}`
                      : `برای ${profile.name}`}
                  </span>
                  <span className="mt-0.5 block text-[0.55rem] text-[var(--muted)]">
                    {profile.type === "SELF"
                      ? "پروفایل اصلی من"
                      : profile.relationshipLabel || "فرد دیگر"}
                    {profile.hasHairProfile ? " · اطلاعات قبلی موجود" : ""}
                  </span>
                </span>
              </label>
            ))}

            <label className="flex min-h-16 cursor-pointer items-center gap-2.5 rounded-2xl border border-dashed border-[var(--brand-300)] bg-white p-3 transition has-[:checked]:border-solid has-[:checked]:border-[var(--brand-700)]">
              <input
                required
                type="radio"
                name="careProfileId"
                value="new"
                checked={selectedProfileId === "new"}
                onChange={() => setSelectedProfileId("new")}
                className="size-4 accent-[var(--brand-700)]"
              />
              <span>
                <span className="block text-xs font-black text-[var(--brand-800)]">
                  برای یک نفر دیگر
                </span>
                <span className="mt-0.5 block text-[0.55rem] text-[var(--muted)]">
                  اسمش را همین‌جا اضافه می‌کنم
                </span>
              </span>
            </label>
          </div>

          {selectedProfileId === "new" && (
            <div className="mt-3 grid gap-3 rounded-2xl border border-[var(--brand-200)] bg-white p-4 sm:grid-cols-2">
              <label
                htmlFor="newProfileName"
                className="text-[0.65rem] font-bold text-[var(--ink)]"
              >
                اسم این شخص
                <input
                  required
                  id="newProfileName"
                  name="newProfileName"
                  placeholder="مثلاً مامان یا آراد"
                  aria-invalid={Boolean(state.subjectErrors?.newProfileName)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border)] px-3 text-xs outline-none focus:border-[var(--brand-700)]"
                />
                {state.subjectErrors?.newProfileName && (
                  <span className="mt-1 block text-[0.6rem] text-red-700">
                    {state.subjectErrors.newProfileName.join(" ")}
                  </span>
                )}
              </label>
              <label
                htmlFor="relationshipLabel"
                className="text-[0.65rem] font-bold text-[var(--ink)]"
              >
                نسبت با شما (اختیاری)
                <input
                  id="relationshipLabel"
                  name="relationshipLabel"
                  placeholder="مثلاً مادر، همسر یا دوست"
                  className="mt-1 min-h-10 w-full rounded-xl border border-[var(--border)] px-3 text-xs outline-none focus:border-[var(--brand-700)]"
                />
              </label>
            </div>
          )}

          {state.subjectErrors?.careProfileId && (
            <p className="mt-2 text-[0.65rem] font-bold text-red-700">
              {state.subjectErrors.careProfileId.join(" ")}
            </p>
          )}
        </fieldset>
      )}

      <div className="border-b border-[var(--border)] px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-black text-[var(--brand-700)]">
            مرحله {new Intl.NumberFormat("fa-IR").format(currentStep + 1)} از{" "}
            {new Intl.NumberFormat("fa-IR").format(steps.length)}
          </p>
          <p className="text-[0.65rem] font-medium text-[var(--muted)]">
            حدود یک دقیقه
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={currentStep + 1}
          aria-label={`مرحله ${currentStep + 1} از ${steps.length}`}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-soft)]"
        >
          <div
            className="h-full rounded-full bg-[var(--brand-700)] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {state.message && (
        <div
          role="alert"
          aria-live="assertive"
          className="mx-5 mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800 sm:mx-8"
        >
          {state.message}
        </div>
      )}

      <div className="flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        {steps.map((item, index) => {
          const active = index === currentStep;
          const errorId = `${item.name}-error`;
          const errors = state.errors?.[item.name];

          if (item.type === "budget") {
            return (
              <fieldset
                key={item.name}
                data-step={index}
                hidden={!active}
                aria-describedby={errors ? errorId : "budget-hint"}
              >
                <StepHeading step={item} />
                <div className="mx-auto mt-9 max-w-lg">
                  <label
                    htmlFor="budgetMaximum"
                    className="sr-only"
                  >
                    حداکثر بودجه به تومان
                  </label>
                  <div className="relative">
                    <input
                      required
                      min="1000"
                      max="1000000000"
                      step="1000"
                      type="number"
                      inputMode="numeric"
                      id="budgetMaximum"
                      name="budgetMaximum"
                      aria-invalid={Boolean(errors)}
                      placeholder="۵۰۰٬۰۰۰"
                      className="persian-numeral min-h-20 w-full rounded-2xl border border-[var(--border)] bg-white px-5 pb-3 pt-4 pl-24 text-left text-2xl font-black text-[var(--ink)] shadow-sm outline-none transition focus:border-[var(--brand-700)] focus:ring-4 focus:ring-[var(--brand-100)]"
                    />
                    <span className="pointer-events-none absolute inset-y-0 left-5 flex items-center text-sm font-bold text-[var(--muted)]">
                      تومان
                    </span>
                  </div>
                  <div
                    id="budget-hint"
                    className="mt-4 flex items-start gap-2 rounded-2xl bg-[var(--sage-100)] px-4 py-3 text-xs leading-6 text-[var(--sage-700)]"
                  >
                    <CheckIcon className="mt-1 size-4 shrink-0" />
                    بودجه فقط برای فیلتر محصولات استفاده می‌شود و به معنی تعهد
                    خرید نیست.
                  </div>
                  {errors && (
                    <p id={errorId} className="mt-3 text-sm font-bold text-red-700">
                      {errors.join(" ")}
                    </p>
                  )}
                </div>
              </fieldset>
            );
          }

          return (
            <fieldset
              key={item.name}
              data-step={index}
              hidden={!active}
              aria-describedby={errors ? errorId : undefined}
            >
              <StepHeading step={item} />
              <div
                role="radiogroup"
                aria-invalid={Boolean(errors)}
                className={`mx-auto mt-8 grid max-w-3xl gap-3 ${
                  item.options.length > 3
                    ? "sm:grid-cols-2"
                    : item.options.length === 2
                      ? "sm:grid-cols-2"
                      : "sm:grid-cols-3"
                }`}
              >
                {item.options.map((option) => (
                  <label
                    key={option.value}
                    className="group relative flex min-h-24 cursor-pointer items-start gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--brand-300)] has-[:checked]:border-[var(--brand-700)] has-[:checked]:bg-[var(--brand-50)] has-[:checked]:shadow-[0_10px_28px_rgba(23,100,94,0.12)]"
                  >
                    <input
                      required
                      type="radio"
                      name={item.name}
                      value={option.value}
                      className="peer sr-only"
                    />
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-[var(--border)] bg-white text-transparent transition peer-checked:border-[var(--brand-700)] peer-checked:bg-[var(--brand-700)] peer-checked:text-white">
                      <CheckIcon className="size-3.5" />
                    </span>
                    <span>
                      <span className="block text-sm font-black text-[var(--ink)]">
                        {option.label}
                      </span>
                      <span className="mt-1 block text-[0.68rem] leading-5 text-[var(--muted)]">
                        {option.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {errors && (
                <p
                  id={errorId}
                  className="mx-auto mt-4 max-w-3xl text-sm font-bold text-red-700"
                >
                  {errors.join(" ")}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-10 mt-auto border-t border-[var(--border)] bg-white/92 px-5 py-4 backdrop-blur sm:static sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={moveToPreviousStep}
            disabled={currentStep === 0 || pending}
            className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-bold text-[var(--muted)] transition hover:bg-[var(--surface-soft)] disabled:invisible"
          >
            <ArrowRightIcon className="size-4" />
            مرحله قبل
          </button>

          {isLastStep ? (
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-65"
            >
              {pending ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                  در حال ساخت پیشنهادها…
                </>
              ) : (
                <>
                  مشاهده پیشنهادهای من
                  <SparklesIcon className="size-4" />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={moveToNextStep}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-7 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)]"
            >
              ادامه
              <ArrowLeftIcon className="size-4" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function StepHeading({
  step,
}: {
  step: Pick<ChoiceStep | BudgetStep, "eyebrow" | "legend" | "hint">;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-black text-[var(--brand-700)]">
        {step.eyebrow}
      </p>
      <legend className="text-balance mt-3 w-full text-2xl font-extrabold leading-[1.65] text-[var(--ink)] sm:text-3xl">
        {step.legend}
      </legend>
      <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-[var(--muted)] sm:text-sm">
        {step.hint}
      </p>
    </div>
  );
}
