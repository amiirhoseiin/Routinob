"use client";

import { useActionState } from "react";
import {
  updateCareProfileAction,
  type CareProfileActionState,
} from "./actions";

const initialCareProfileState: CareProfileActionState = { message: "" };

export function ProfileDetailsForm({
  profile,
}: {
  profile: {
    id: string;
    name: string;
    type: "SELF" | "OTHER";
    relationshipLabel: string | null;
    experienceNotes: string | null;
  };
}) {
  const [state, formAction, pending] = useActionState(
    updateCareProfileAction,
    initialCareProfileState,
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="profileId" value={profile.id} />

      <FormField
        id="profile-name"
        name="name"
        label={profile.type === "SELF" ? "نام شما" : "نام این شخص"}
        defaultValue={profile.name}
        errors={state.errors?.name}
      />

      {profile.type === "OTHER" && (
        <FormField
          id="relationship-label"
          name="relationshipLabel"
          label="نسبت با شما (اختیاری)"
          defaultValue={profile.relationshipLabel ?? ""}
          placeholder="مثلاً مادر، همسر یا دوست"
          errors={state.errors?.relationshipLabel}
          required={false}
        />
      )}

      <label
        htmlFor="experience-notes"
        className="block text-xs font-bold text-[var(--ink)]"
      >
        تجربه‌های قبلی و نکته‌های مهم
        <textarea
          id="experience-notes"
          name="experienceNotes"
          rows={6}
          maxLength={2000}
          defaultValue={profile.experienceNotes ?? ""}
          placeholder="مثلاً محصولاتی که قبلاً نتیجه خوبی نداشته‌اند، عادت‌های مراقبتی یا نکته‌ای که دوست دارید برای دفعات بعد در پروفایل بماند."
          aria-invalid={Boolean(state.errors?.experienceNotes)}
          className="mt-1.5 w-full resize-y rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-sm leading-7 outline-none transition focus:border-[var(--brand-700)] focus:ring-4 focus:ring-[var(--brand-100)]"
        />
        <span className="mt-1.5 block text-[0.62rem] leading-5 text-[var(--muted)]">
          این یادداشت فعلاً فقط ذخیره می‌شود. تحلیل آن با AI و اثرگذاری روی
          پیشنهادها در مرحله آینده اضافه خواهد شد.
        </span>
        {state.errors?.experienceNotes && (
          <span className="mt-1 block text-[0.65rem] text-red-700">
            {state.errors.experienceNotes.join(" ")}
          </span>
        )}
      </label>

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`rounded-xl px-4 py-3 text-xs font-bold leading-6 ${
            state.success
              ? "border border-[var(--brand-200)] bg-[var(--brand-50)] text-[var(--brand-800)]"
              : "border border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center rounded-full bg-[var(--brand-700)] px-6 text-xs font-black text-white transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "در حال ذخیره…" : "ذخیره تغییرات پروفایل"}
      </button>
    </form>
  );
}

function FormField({
  id,
  name,
  label,
  errors,
  required = true,
  ...props
}: {
  id: string;
  name: string;
  label: string;
  errors?: string[];
  required?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label htmlFor={id} className="block text-xs font-bold text-[var(--ink)]">
      {label}
      <input
        {...props}
        id={id}
        name={name}
        required={required}
        aria-invalid={Boolean(errors)}
        className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-4 text-sm outline-none transition focus:border-[var(--brand-700)] focus:ring-4 focus:ring-[var(--brand-100)]"
      />
      {errors && (
        <span className="mt-1 block text-[0.65rem] text-red-700">
          {errors.join(" ")}
        </span>
      )}
    </label>
  );
}
