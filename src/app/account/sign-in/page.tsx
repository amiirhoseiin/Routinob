import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNextPath } from "@/features/auth/session";
import { AccountAccessShell } from "../account-access-shell";
import { SignInForm } from "../auth-forms";

export const metadata: Metadata = {
  title: "ورود",
  description: "ورود به حساب شخصی روتینوب",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const nextPath = safeNextPath(params.next ?? null);

  if (user) redirect(nextPath);

  return (
    <AccountAccessShell
      eyebrow="خوش برگشتی"
      title="وارد حساب روتینوب شو"
      description="پروفایل خودت یا افرادی که قبلاً ثبت کرده‌ای انتخاب کن و بدون تکرار اطلاعات، پیشنهادهای مناسب را ببین."
    >
      <SignInForm nextPath={nextPath} />
    </AccountAccessShell>
  );
}
