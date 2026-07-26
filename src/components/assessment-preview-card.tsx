"use client";

import { useState } from "react";
import { CheckIcon } from "./icons";

type ConcernId = "frizz-dryness" | "oily-scalp" | "fragrance-sensitivity";

type ConcernOption = {
  id: ConcernId;
  label: string;
};

type ConcernResult = {
  focus: string;
  explanation: string;
  routineHint: string;
};

const concernOptions: readonly ConcernOption[] = [
  { id: "frizz-dryness", label: "خشک‌شدن و وزی مو" },
  { id: "oily-scalp", label: "چربی مو" },
  { id: "fragrance-sensitivity", label: "رایحه‌ی قوی محصولات" },
];

const personalizationSteps = [
  { number: "۱", label: "پاسخ تو" },
  { number: "۲", label: "بررسی نیاز" },
  { number: "۳", label: "ساخت روتین" },
] as const;

const concernResults: Record<ConcernId, ConcernResult> = {
  "frizz-dryness": {
    focus: "آبرسانی و کنترل وزی مو",
    explanation:
      "برای حفظ رطوبت مو، شست‌وشوی ملایم و آبرسانی در اولویت قرار می‌گیرن.",
    routineHint: "شست‌وشوی ملایم · آبرسانی · کنترل وزی مو",
  },
  "oily-scalp": {
    focus: "کنترل چربی بدون خشکی ساقه",
    explanation:
      "چربی اضافه کنترل می‌شه، بدون این‌که ساقه‌ی مو خشک بشه.",
    routineHint: "شست‌وشوی متعادل · کنترل چربی · مراقبت از ساقه",
  },
  "fragrance-sensitivity": {
    focus: "مراقبت ملایم بدون رایحه‌ی قوی",
    explanation:
      "محصولات با رایحه‌ی ملایم و فرمول سازگار، در اولویت روتینت قرار می‌گیرن.",
    routineHint: "فرمول ملایم · رایحه‌ی کم · سازگاری بیشتر",
  },
};

export function AssessmentPreviewCard() {
  const [selectedConcern, setSelectedConcern] =
    useState<ConcernId>("frizz-dryness");
  const result = concernResults[selectedConcern];

  return (
    <section
      aria-labelledby="assessment-preview-title"
      className="assessment-preview-card"
    >
      <h2
        id="assessment-preview-title"
        className="text-[0.92rem] font-black leading-7 text-[var(--ink)]"
      >
        پیشنهادت از نیاز موهات شروع می‌شه
      </h2>
      <p className="mt-1 text-[0.72rem] leading-6 text-[var(--muted)]">
        کدوم مورد بیشتر اذیتت می‌کنه؟
      </p>

      <fieldset className="mt-3 min-w-0">
        <legend className="sr-only">
          مهم‌ترین نیاز یا ترجیح برای نمایش پیشنهاد اولیه
        </legend>
        <div className="assessment-preview-options">
          {concernOptions.map((concern) => {
            const isSelected = selectedConcern === concern.id;

            return (
              <button
                key={concern.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedConcern(concern.id)}
                className="assessment-preview-option"
                data-selected={isSelected}
              >
                <span
                  aria-hidden="true"
                  className="assessment-preview-option-mark"
                >
                  {isSelected ? <CheckIcon className="size-3.5" /> : null}
                </span>
                <span>{concern.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="assessment-preview-result">
        <div aria-live="polite" aria-atomic="true">
          <div
            key={selectedConcern}
            className="assessment-preview-result-content"
          >
            <p className="assessment-preview-result-label">
              <span aria-hidden="true">
                <CheckIcon className="size-3" />
              </span>
              تمرکز روتین تو
            </p>
            <p className="mt-2 text-sm font-black leading-6 text-[var(--ink)]">
              {result.focus}
            </p>
            <p className="assessment-preview-result-description">
              {result.explanation}
            </p>

            <div className="assessment-preview-route">
              <p className="assessment-preview-route-label">
                اولویت‌های مراقبت
              </p>
              <p className="assessment-preview-route-hint">
                {result.routineHint}
              </p>
            </div>
          </div>
        </div>

        <ol
          aria-label="مسیر ساخت پیشنهاد"
          className="assessment-preview-process"
        >
          {personalizationSteps.map((step) => (
            <li key={step.number}>
              <span aria-hidden="true">{step.number}</span>
              {step.label}
            </li>
          ))}
        </ol>

        <p className="assessment-preview-note">
          در ارزیابی کامل، نوع مو، پوست سر، بودجه و ترجیحاتت هم بررسی می‌شن.
        </p>
      </div>
    </section>
  );
}
