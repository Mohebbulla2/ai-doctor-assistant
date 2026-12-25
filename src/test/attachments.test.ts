import { expect, it } from "vitest";
import {
  validateAttachments,
  MAX_IMAGE_BYTES,
  fitWithin,
  imagePlaceholder,
} from "@/lib/attachments";
it("allows at most 10 images including existing attachments", () => {
  const file = { type: "image/png", size: 10 };
  expect(validateAttachments(Array(10).fill(file), 0)).toBe(null);
  expect(validateAttachments([file, file], 9)).toBe("count");
});
it("allows exactly 5 MB per compressed image and rejects larger", () => {
  expect(MAX_IMAGE_BYTES).toBe(5 * 1024 * 1024);
  expect(validateAttachments([{ type: "image/jpeg", size: MAX_IMAGE_BYTES }], 0)).toBe(null);
  expect(validateAttachments([{ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 }], 0)).toBe("size");
});
it("accepts JPG, PNG and WebP only", () => {
  expect(
    validateAttachments(
      ["image/jpeg", "image/png", "image/webp"].map((type) => ({ type, size: 10 })),
      0,
    ),
  ).toBe(null);
  expect(validateAttachments([{ type: "image/gif", size: 10 }], 0)).toBe("type");
});
it("resizes the longest side to at most 1600 px", () => {
  expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
  expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
});
it("saves a count placeholder instead of images", () => {
  expect(imagePlaceholder(3)).toBe("[3 images attached]");
  expect(imagePlaceholder(1)).toBe("[1 image attached]");
});
