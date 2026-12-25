import { expect, it } from "vitest";
import { doctors, parseSpecialty } from "@/lib/doctors";
it("uses six real profiles without invented fees or photos", () => {
  expect(doctors).toHaveLength(6);
  expect(doctors.every((d) => d.consultationFeeBDT === null && d.photo === "")).toBe(true);
});
it("demo availability is three available, two busy, one unavailable", () => {
  expect(doctors.filter((d) => d.availability === "available")).toHaveLength(3);
  expect(doctors.filter((d) => d.availability === "busy")).toHaveLength(2);
  expect(doctors.filter((d) => d.availability === "unavailable")).toHaveLength(1);
});
it("matches specialty tags only to actual doctors", () => {
  expect(parseSpecialty("assessment\n[[SPECIALTY:dermatology]]").doctors.map((d) => d.id)).toEqual([
    "dr-a-k-m-mahmudul-hoque-khair",
  ]);
  expect(parseSpecialty("[[SPECIALTY:unknown]]").doctors).toEqual([]);
});
it("recommends at most two specialties and ignores repeats", () => {
  const r = parseSpecialty(
    "text\n[[SPECIALTY:dermatology]]\n[[SPECIALTY:dermatology]]\n[[SPECIALTY:urology]]\n[[SPECIALTY:medicine]]",
  );
  expect(r.keys).toEqual(["dermatology", "urology"]);
  expect(r.doctors).toHaveLength(2);
  expect(r.text).toBe("text");
});
