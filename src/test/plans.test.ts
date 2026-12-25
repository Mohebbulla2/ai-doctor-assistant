import { describe, expect, it } from "vitest";
import {
  canConsult,
  canGenerateReport,
  countReportsInMonth,
  checkContact,
  contactUsage,
  CONTACT_PERIOD_MS,
} from "@/lib/plans";

describe("plan rules", () => {
  it("health reports are unlimited for Free users too", () => {
    expect(canGenerateReport("free", 5)).toBe(true);
    expect(canGenerateReport("free", 500)).toBe(true);
  });

  it("pro plan has unlimited reports", () => {
    expect(canGenerateReport("pro", 500)).toBe(true);
  });

  it("AI assistant is unlimited for every plan", () => {
    for (const plan of ["free", "pro", "premium"] as const) expect(canConsult(plan)).toBe(true);
  });
  it("Free allows three contacts and blocks the fourth regardless of doctor", () => {
    expect(checkContact("free", "available", [100, 200], 300).allowed).toBe(true);
    expect(checkContact("free", "available", [100, 200, 300], 400)).toMatchObject({
      allowed: false,
      reason: "limit",
      used: 3,
    });
  });
  it("availability is checked before the limit", () => {
    expect(checkContact("free", "unavailable", [100, 200, 300], 400).reason).toBe("unavailable");
  });
  it("busy doctors allow contacts", () => {
    expect(checkContact("free", "busy", [], 100).allowed).toBe(true);
  });
  it("period resets exactly 30 days from the first contact", () => {
    expect(CONTACT_PERIOD_MS).toBe(30 * 24 * 60 * 60 * 1000);
    expect(contactUsage([100, 200, 300], 100 + CONTACT_PERIOD_MS - 1)).toEqual({
      used: 3,
      resetAt: 100 + CONTACT_PERIOD_MS,
    });
    expect(contactUsage([100, 200, 300], 100 + CONTACT_PERIOD_MS)).toEqual({
      used: 0,
      resetAt: null,
    });
    expect(contactUsage([100, 200, 300, 100 + CONTACT_PERIOD_MS], 100 + CONTACT_PERIOD_MS)).toEqual(
      { used: 1, resetAt: 100 + 2 * CONTACT_PERIOD_MS },
    );
  });
  it("paid plans have unlimited doctor contacts and reports", () => {
    for (const plan of ["pro", "premium"] as const) {
      expect(
        checkContact(
          plan,
          "available",
          Array.from({ length: 100 }, (_, i) => i + 1),
          200,
        ).allowed,
      ).toBe(true);
      expect(canGenerateReport(plan, 1000)).toBe(true);
    }
  });

  it("counts only reports from the current month", () => {
    const now = new Date(2026, 10, 15);
    const dates = [new Date(2026, 10, 1).getTime(), new Date(2026, 9, 30).getTime()];
    expect(countReportsInMonth(dates, now)).toBe(1);
  });
});
