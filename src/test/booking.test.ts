import { expect, it } from "vitest";
import { BOOKING_TIMES, bookingDates, validBooking } from "@/lib/booking";
it("offers the next seven days across a month boundary", () => {
  expect(bookingDates(new Date(2026, 10, 28, 12))).toEqual([
    "2026-11-29",
    "2026-11-30",
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
  ]);
});
it("offers six time slots and rejects other dates or times", () => {
  expect(BOOKING_TIMES).toHaveLength(6);
  const now = new Date(2026, 10, 28, 12);
  expect(validBooking("2026-11-29", "09:00 AM", now)).toBe(true);
  expect(validBooking("2026-12-06", "09:00 AM", now)).toBe(false);
  expect(validBooking("2026-11-29", "08:00 PM", now)).toBe(false);
});
