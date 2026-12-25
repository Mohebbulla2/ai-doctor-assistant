import { describe, expect, it } from "vitest";
import { emailSchema, passwordSchema, safeAuthRedirect, signUpSchema } from "@/lib/auth-validation";

describe("account rules", () => {
  const signup = {
    name: "Test Patient",
    email: "patient@example.com",
    password: "secret123",
    confirm: "secret123",
    agreed: true,
  };
  it("requires a valid email", () => {
    expect(emailSchema.safeParse("not-email").success).toBe(false);
  });
  it("requires at least six password characters", () => {
    expect(passwordSchema.safeParse("12345").success).toBe(false);
    expect(passwordSchema.safeParse("123456").success).toBe(true);
  });
  it("requires matching confirmation", () => {
    expect(signUpSchema.safeParse({ ...signup, confirm: "different" }).success).toBe(false);
  });
  it("requires prototype agreement", () => {
    expect(signUpSchema.safeParse({ ...signup, agreed: false }).success).toBe(false);
  });
  it("collects a nonempty full name", () => {
    expect(signUpSchema.safeParse({ ...signup, name: " " }).success).toBe(false);
    expect(signUpSchema.parse(signup).name).toBe("Test Patient");
  });
  it("returns to a safe originating page otherwise dashboard", () => {
    expect(safeAuthRedirect("/doctors?query=skin")).toBe("/doctors?query=skin");
    for (const value of [
      undefined,
      "https://evil.test",
      "//evil.test",
      "/\\evil.test",
      "/auth",
      "/reset-password",
    ])
      expect(safeAuthRedirect(value)).toBe("/dashboard");
  });
});
