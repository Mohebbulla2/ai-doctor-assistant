import { z } from "zod";

export function safeAuthRedirect(value: string | undefined) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.includes("\\") ||
    [...value].some((character) => character.charCodeAt(0) <= 32)
  )
    return "/dashboard";
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local" || ["/auth", "/reset-password"].includes(url.pathname))
      return "/dashboard";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dashboard";
  }
}

export const emailSchema = z.string().trim().email("Enter a valid email address.").max(255);
export const passwordSchema = z.string().min(6, "Password must be at least 6 characters.").max(128);
export const signInSchema = z.object({ email: emailSchema, password: passwordSchema });
export const signUpSchema = signInSchema
  .extend({
    name: z
      .string()
      .trim()
      .min(1, "Enter your full name.")
      .max(100, "Name must be 100 characters or fewer."),
    confirm: z.string(),
    agreed: z.boolean().refine(Boolean, "Please agree to the educational prototype notice."),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Passwords do not match.",
  });
export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Passwords do not match.",
  });
