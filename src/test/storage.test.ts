import { beforeEach, expect, it } from "vitest";
import {
  saveContact,
  getContacts,
  saveAppointment,
  getAppointments,
  saveConsultation,
  getConsultation,
} from "@/lib/storage";
beforeEach(() => localStorage.clear());
it("counts repeated contacts and keeps users separate", () => {
  saveContact("user-a", 100);
  saveContact("user-a", 101);
  saveContact("user-a", 102);
  expect(getContacts("user-a")).toEqual([100, 101, 102]);
  expect(getContacts("user-b")).toEqual([]);
});
it("reads demo appointments back only for the owning user", () => {
  const appointment = {
    id: "one",
    doctorId: "real-doctor",
    date: "2026-11-29",
    time: "09:00 AM",
    patient: "Test",
    reason: "Headache",
    createdAt: 100,
  };
  saveAppointment("user-a", appointment);
  expect(getAppointments("user-a")).toEqual([appointment]);
  expect(getAppointments("user-b")).toEqual([]);
});
it("preserves older consultation history", () => {
  const c = {
    id: "old",
    doctorId: "general-physician",
    messages: [{ role: "user" as const, content: "headache", ts: 100 }],
    createdAt: 100,
    updatedAt: 100,
  };
  saveConsultation("user-a", c);
  expect(getConsultation("user-a", "old")).toEqual(c);
});
