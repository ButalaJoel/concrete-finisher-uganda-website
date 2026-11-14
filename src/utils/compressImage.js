// ======================================================
// Shrinks photos in the browser before they upload.
// A 15 MB phone photo becomes roughly 0.3–0.8 MB at
// 2400px, which is all the website ever shows, so
// creating a project takes seconds instead of minutes.
// ======================================================

const MAX_SIDE = 2400;
const QUALITY = 0.82;
const SKIP_BELOW_BYTES = 800 * 1024;

export async function compressImage(file) {
  if (!file || !file.type?.startsWith("image/") || file.type === "image/gif") return file;
  if (file.size < SKIP_BELOW_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff"; // PNGs with transparency get a white background
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY));
    if (!blob || blob.size >= file.size) return file;

    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    // Unsupported format (e.g. HEIC in some browsers): upload the original.
    return file;
  }
}

export const compressImages = (files) => Promise.all((files || []).map(compressImage));
