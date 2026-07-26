import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("یک ایمیل معتبر وارد کنید.")
  .max(254, "ایمیل بیش از حد طولانی است.");

const passwordSchema = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
  .max(128, "رمز عبور بیش از حد طولانی است.");

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "نام باید حداقل ۲ کاراکتر باشد.")
      .max(60, "نام نمی‌تواند بیشتر از ۶۰ کاراکتر باشد."),
    email: emailSchema,
    password: passwordSchema,
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    path: ["passwordConfirmation"],
    message: "تکرار رمز عبور با رمز اصلی یکسان نیست.",
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "رمز عبور را وارد کنید."),
});

export type SignUpField = keyof z.input<typeof signUpSchema>;
export type SignInField = keyof z.input<typeof signInSchema>;
