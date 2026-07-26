"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeftIcon, ShieldCheckIcon } from "@/components/icons";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "./actions";

const inputClassName =
  "mt-1.5 min-h-12 w-full rounded-xl border border-[var(--border)] bg-white px-4 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--brand-700)] focus:ring-4 focus:ring-[var(--brand-100)]";
const initialAuthState: AuthActionState = { message: "" };

export function SignUpForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    initialAuthState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <AccountField
        id="name"
        name="name"
        label="نام و نام خانوادگی"
        autoComplete="name"
        placeholder="مثلاً نازنین احمدی"
        errors={state.errors?.name}
      />
      <AccountField
        id="signup-email"
        name="email"
        type="email"
        label="ایمیل"
        autoComplete="email"
        placeholder="name@example.com"
        dir="ltr"
        errors={state.errors?.email}
      />
      <AccountField
        id="signup-password"
        name="password"
        type="password"
        label="رمز عبور"
        autoComplete="new-password"
        placeholder="حداقل ۸ کاراکتر"
        dir="ltr"
        errors={state.errors?.password}
      />
      <AccountField
        id="password-confirmation"
        name="passwordConfirmation"
        type="password"
        label="تکرار رمز عبور"
        autoComplete="new-password"
        placeholder="رمز عبور را دوباره وارد کنید"
        dir="ltr"
        errors={state.errors?.passwordConfirmation}
      />

      <ActionMessage state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "در حال ساخت حساب…" : "ساخت حساب و پروفایل من"}
        {!pending && <ArrowLeftIcon className="size-4" />}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[0.65rem] leading-5 text-[var(--muted)]">
        <ShieldCheckIcon className="size-4 text-[var(--sage-700)]" />
        رمز عبور به‌صورت هش‌شده نگهداری می‌شود.
      </p>

      <p className="text-center text-xs text-[var(--muted)]">
        قبلاً عضو شده‌اید؟{" "}
        <Link
          href={`/account/sign-in?next=${encodeURIComponent(nextPath)}`}
          className="font-black text-[var(--brand-700)]"
        >
          وارد حساب شوید
        </Link>
      </p>
    </form>
  );
}

export function SignInForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialAuthState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <AccountField
        id="signin-email"
        name="email"
        type="email"
        label="ایمیل"
        autoComplete="email"
        placeholder="name@example.com"
        dir="ltr"
        errors={state.errors?.email}
      />
      <AccountField
        id="signin-password"
        name="password"
        type="password"
        label="رمز عبور"
        autoComplete="current-password"
        placeholder="رمز عبور حساب"
        dir="ltr"
        errors={state.errors?.password}
      />

      <ActionMessage state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--brand-700)] px-6 text-sm font-black text-white shadow-[var(--shadow-brand)] transition hover:bg-[var(--brand-800)] disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "در حال ورود…" : "ورود به حساب من"}
        {!pending && <ArrowLeftIcon className="size-4" />}
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        هنوز حساب ندارید؟{" "}
        <Link
          href={`/account/sign-up?next=${encodeURIComponent(nextPath)}`}
          className="font-black text-[var(--brand-700)]"
        >
          عضویت در روتینوب
        </Link>
      </p>
    </form>
  );
}

function AccountField({
  id,
  name,
  label,
  errors,
  type = "text",
  ...inputProps
}: {
  id: string;
  name: string;
  label: string;
  errors?: string[];
  type?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "name" | "type">) {
  const errorId = `${id}-error`;

  return (
    <label htmlFor={id} className="block text-xs font-bold text-[var(--ink)]">
      {label}
      <input
        {...inputProps}
        id={id}
        name={name}
        type={type}
        required
        aria-invalid={Boolean(errors)}
        aria-describedby={errors ? errorId : undefined}
        className={inputClassName}
      />
      {errors && (
        <span
          id={errorId}
          className="mt-1.5 block text-[0.68rem] leading-5 text-red-700"
        >
          {errors.join(" ")}
        </span>
      )}
    </label>
  );
}

function ActionMessage({
  state,
}: {
  state: { message: string };
}) {
  if (!state.message) return null;

  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold leading-6 text-red-800"
    >
      {state.message}
    </p>
  );
}
