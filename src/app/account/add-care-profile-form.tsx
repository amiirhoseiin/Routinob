"use client";

import { useActionState } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import {
  addCareProfileAction,
  type CareProfileActionState,
} from "./actions";

const initialCareProfileState: CareProfileActionState = { message: "" };

export function AddCareProfileForm() {
  const [state, formAction, pending] = useActionState(
    addCareProfileAction,
    initialCareProfileState,
  );

  return (
    <form action={formAction} className="mt-5 grid gap-4 sm:grid-cols-2">
      <ProfileField
        id="new-profile-name"
        name="name"
        label="اسم این شخص"
        placeholder="مثلاً مامان، آراد یا نازنین"
        errors={state.errors?.name}
      />
      <ProfileField
        id="new-profile-relationship"
        name="relationshipLabel"
        label="نسبت با شما (اختیاری)"
        placeholder="مثلاً مادر، همسر یا دوست"
        errors={state.errors?.relationshipLabel}
        required={false}
      />

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-xs font-bold leading-6 sm:col-span-2 ${
            state.success
              ? "border border-[var(--brand-200)] bg-[var(--brand-50)] text-[var(--brand-800)]"
              : "border border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--brand-700)] px-5 text-xs font-black text-white transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "در حال ثبت…" : "اضافه کردن این شخص"}
          {!pending && <ArrowLeftIcon className="size-3.5" />}
        </button>
      </div>
    </form>
  );
}

function ProfileField({
  id,
  name,
  label,
  placeholder,
  errors,
  required = true,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  errors?: string[];
  required?: boolean;
}) {
  const errorId = `${id}-error`;

  return (
    <label htmlFor={id} className="block text-xs font-bold text-[var(--ink)]">
      {label}
      <input
        id={id}
        name={name}
        required={required}
        placeholder={placeholder}
        aria-invalid={Boolean(errors)}
        aria-describedby={errors ? errorId : undefined}
        className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-4 text-sm outline-none transition focus:border-[var(--brand-700)] focus:ring-4 focus:ring-[var(--brand-100)]"
      />
      {errors && (
        <span
          id={errorId}
          className="mt-1 block text-[0.65rem] text-red-700"
        >
          {errors.join(" ")}
        </span>
      )}
    </label>
  );
}
