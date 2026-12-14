import type { ImageStats } from "@/lib/types";

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

/**
 * Downscale the photo for storage/upload and compute coarse colour statistics.
 * Runs entirely in the browser; the original file never leaves the device.
 */
export async function prepareLeafImage(file: File, maxSide = 640) {
  const img = await loadImage(file);
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.72);

  // Sample a smaller copy for statistics.
  const sw = 128;
  const sh = Math.max(1, Math.round((h / w) * sw));
  const sample = document.createElement("canvas");
  sample.width = sw;
  sample.height = sh;
  const sctx = sample.getContext("2d")!;
  sctx.drawImage(img, 0, 0, sw, sh);
  const { data } = sctx.getImageData(0, 0, sw, sh);

  let green = 0, yellow = 0, brown = 0, dark = 0, pale = 0;
  const n = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const { h: hue, s, v } = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (v < 0.16) dark++;
    else if (s < 0.14 && v > 0.78) pale++;
    else if (hue >= 72 && hue <= 170 && s > 0.18) green++;
    else if (hue >= 42 && hue < 72 && s > 0.25 && v > 0.4) yellow++;
    else if (hue >= 8 && hue < 42 && s > 0.25 && v < 0.78) brown++;
  }

  const stats: ImageStats = {
    green: green / n,
    yellow: yellow / n,
    brown: brown / n,
    dark: dark / n,
    pale: pale / n,
    width: w,
    height: h,
  };
  return { dataUrl, stats };
}
