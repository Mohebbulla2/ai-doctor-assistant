export const MAX_IMAGES = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIDE = 1600;
export const TOO_MANY_IMAGES = "You can attach up to 10 images per message.";

/** Count is checked on selection; size is checked after browser compression. */
export function validateAttachments(files: { type: string; size: number }[], existing: number) {
  if (files.length + existing > MAX_IMAGES) return "count";
  if (files.some((f) => !ACCEPTED_IMAGE_TYPES.includes(f.type))) return "type";
  if (files.some((f) => f.size > MAX_IMAGE_BYTES)) return "size";
  return null;
}

/** Scale so the longest side is at most MAX_IMAGE_SIDE, never upscaling. */
export function fitWithin(width: number, height: number, max = MAX_IMAGE_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export function dataUrlBytes(url: string) {
  const b = url.split(",")[1] ?? "";
  return (b.length * 3) / 4 - (b.endsWith("==") ? 2 : b.endsWith("=") ? 1 : 0);
}

/** Browser-only: resize and re-encode as JPEG (quality 0.8). */
export async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

export function imagePlaceholder(count: number) {
  return count ? `[${count} image${count === 1 ? "" : "s"} attached]` : "";
}

export const THUMB_SIDE = 200;

/** Browser-only: small JPEG copy (longest side 200 px, quality 0.6) saved with the message. */
export async function makeThumbnail(dataUrl: string): Promise<string> {
  const img = new Image();
  img.src = dataUrl;
  await img.decode();
  const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight, THUMB_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.6);
}

/** Older messages stored "[N images attached]" in the text; hide it from display. */
export function stripImagePlaceholder(text: string) {
  return text.replace(/^\[(?:\d+ )?images? attached\]$/gim, "").trim();
}
