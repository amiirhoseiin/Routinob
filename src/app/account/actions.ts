"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/features/auth/password";
import { mergeGuestCartForUser } from "@/features/cart/guest-cart";
import {
  createUserSession,
  destroyCurrentSession,
  generateSessionCredentials,
  requireCurrentUser,
  safeNextPath,
  setSessionCookie,
} from "@/features/auth/session";
import {
  signInSchema,
  signUpSchema,
  type SignInField,
  type SignUpField,
} from "@/features/auth/validation";
import {
  careProfileSchema,
  profileDetailsSchema,
} from "@/features/care-profiles/validation";

export type AuthActionState<TField extends string = string> = {
  message: string;
  errors?: Partial<Record<TField, string[]>>;
};

export async function signUpAction(
  _previousState: AuthActionState<SignUpField>,
  formData: FormData,
): Promise<AuthActionState<SignUpField>> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    passwordConfirmation: formData.get("passwordConfirmation"),
  });

  if (!parsed.success) {
    return {
      message: "لطفاً اطلاعات عضویت را بررسی کنید.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const session = generateSessionCredentials();

  let createdUserId: string;
  try {
    const createdUser = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        careProfiles: {
          create: {
            name: parsed.data.name,
            type: "SELF",
            isDefault: true,
          },
        },
        sessions: {
          create: {
            tokenHash: session.tokenHash,
            expiresAt: session.expiresAt,
          },
        },
      },
      select: { id: true },
    });
    createdUserId = createdUser.id;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message:
          "با این ایمیل قبلاً حسابی ساخته شده است. از بخش ورود استفاده کنید.",
        errors: { email: ["این ایمیل قبلاً ثبت شده است."] },
      };
    }

    console.error("Failed to create Routinob account.", error);
    return {
      message:
        "ساخت حساب انجام نشد. لطفاً چند لحظه دیگر دوباره تلاش کنید.",
    };
  }

  await mergeGuestCartAfterAuthentication(createdUserId);
  await setSessionCookie(session.token, session.expiresAt);
  redirect(safeNextPath(formData.get("next")));
}

export async function signInAction(
  _previousState: AuthActionState<SignInField>,
  formData: FormData,
): Promise<AuthActionState<SignInField>> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      message: "ایمیل و رمز عبور را بررسی کنید.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  const isValid =
    user?.passwordHash &&
    (await verifyPassword(parsed.data.password, user.passwordHash));

  if (!user || !isValid) {
    return {
      message: "ایمیل یا رمز عبور درست نیست.",
    };
  }

  await createUserSession(user.id);
  await mergeGuestCartAfterAuthentication(user.id);
  redirect(safeNextPath(formData.get("next")));
}

async function mergeGuestCartAfterAuthentication(userId: string) {
  try {
    await mergeGuestCartForUser(userId);
  } catch (error) {
    // Authentication must still succeed. The untouched guest cookie allows a
    // later retry instead of losing the shopper's selections.
    console.error("Failed to merge the guest cart after authentication.", error);
  }
}

export async function signOutAction() {
  await destroyCurrentSession();
  redirect("/");
}

export type CareProfileActionState = {
  message: string;
  success?: boolean;
  errors?: {
    name?: string[];
    relationshipLabel?: string[];
    experienceNotes?: string[];
  };
};

export async function addCareProfileAction(
  _previousState: CareProfileActionState,
  formData: FormData,
): Promise<CareProfileActionState> {
  const user = await requireCurrentUser("/account");
  const parsed = careProfileSchema.safeParse({
    name: formData.get("name"),
    relationshipLabel: formData.get("relationshipLabel"),
  });

  if (!parsed.success) {
    return {
      message: "نام و نسبت این فرد را بررسی کنید.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.careProfile.create({
      data: {
        userId: user.id,
        name: parsed.data.name,
        type: "OTHER",
        relationshipLabel: parsed.data.relationshipLabel || null,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "فردی با این نام از قبل در حساب شما وجود دارد.",
        errors: { name: ["این نام قبلاً ثبت شده است."] },
      };
    }

    console.error("Failed to add care profile.", error);
    return {
      message: "ثبت این فرد انجام نشد. لطفاً دوباره تلاش کنید.",
    };
  }

  revalidatePath("/account");
  revalidatePath("/shopping");

  return {
    message: `${parsed.data.name} به پروفایل‌های مراقبتی شما اضافه شد.`,
    success: true,
  };
}

export async function updateCareProfileAction(
  _previousState: CareProfileActionState,
  formData: FormData,
): Promise<CareProfileActionState> {
  const user = await requireCurrentUser("/account");
  const profileId = formData.get("profileId");
  const parsed = profileDetailsSchema.safeParse({
    name: formData.get("name"),
    relationshipLabel: formData.get("relationshipLabel") ?? "",
    experienceNotes: formData.get("experienceNotes") ?? "",
  });

  if (typeof profileId !== "string" || !parsed.success) {
    return {
      message: "اطلاعات پروفایل را بررسی کنید.",
      errors: parsed.success
        ? undefined
        : parsed.error.flatten().fieldErrors,
    };
  }

  const profile = await prisma.careProfile.findFirst({
    where: {
      id: profileId,
      userId: user.id,
    },
    select: {
      id: true,
      type: true,
    },
  });

  if (!profile) {
    return { message: "این پروفایل در حساب شما پیدا نشد." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.careProfile.update({
        where: { id: profile.id },
        data: {
          name: parsed.data.name,
          relationshipLabel:
            profile.type === "OTHER"
              ? parsed.data.relationshipLabel || null
              : null,
        },
      });

      await tx.hairProfile.upsert({
        where: { careProfileId: profile.id },
        create: {
          careProfileId: profile.id,
          experienceNotes: parsed.data.experienceNotes || null,
          derivedNeeds: [],
          derivedRequirements: [],
          derivedRestrictions: [],
        },
        update: {
          experienceNotes: parsed.data.experienceNotes || null,
        },
      });

      if (profile.type === "SELF") {
        await tx.user.update({
          where: { id: user.id },
          data: { name: parsed.data.name },
        });
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "فردی با این نام از قبل در حساب شما وجود دارد.",
        errors: { name: ["این نام قبلاً ثبت شده است."] },
      };
    }

    console.error("Failed to update care profile.", error);
    return {
      message: "ذخیره تغییرات انجام نشد. لطفاً دوباره تلاش کنید.",
    };
  }

  revalidatePath("/account");
  revalidatePath(`/account/profiles/${profile.id}`);
  revalidatePath("/shopping");

  return {
    message: "اطلاعات این پروفایل با موفقیت ذخیره شد.",
    success: true,
  };
}
