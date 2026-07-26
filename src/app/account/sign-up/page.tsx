import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNextPath } from "@/features/auth/session";
import { AccountAccessShell } from "../account-access-shell";
import { SignUpForm } from "../auth-forms";

export const metadata: Metadata = {
  title: "عضویت",
  description: "ساخت حساب و پروفایل مراقبتی در روتینوب",
};

export default async function SignUpPage({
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
      eyebrow="شروع یک تجربه شخصی‌تر"
      title="حساب خودت را بساز"
      description="با عضویت، یک پروفایل «خودم» برایت ساخته می‌شود و بعداً می‌توانی افراد دیگری را هم به حسابت اضافه کنی."
    >
      <SignUpForm nextPath={nextPath} />
    </AccountAccessShell>
  );
}
