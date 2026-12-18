import type { Limits } from "./store";

/** Client-side preparation before upload: type check, size limits, image compression + thumbnail.
 *  The server re-checks everything (real file type from its bytes, size, duplicates). */

export const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
export const fmtSize = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n === 0 ? "0 KB" : `${Math.max(1, Math.round(n / 1024))} KB`);

export interface Prepared { file: Blob; name: string; thumb?: Blob; w?: number; h?: number; before: number; after: number }

async function loadImage(blob: Blob) {
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Could not read this image")); i.src = url; });
  } finally { setTimeout(() => URL.revokeObjectURL(url), 0); }
}
function draw(img: HTMLImageElement, maxPx: number) {
  const k = Math.min(1, maxPx / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); // flatten transparent PNGs onto white
  g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const toJpeg = (c: HTMLCanvasElement, q: number) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Compression failed"))), "image/jpeg", q));

/** Throws a readable message if the file can't be stored within the limits. */
export async function prepare(file: File, L: Limits): Promise<Prepared> {
  if (!L.types.includes(file.type)) throw new Error(`${file.name}: only JPG, PNG, WEBP or PDF files are allowed.`);
  if (file.size > L.rawMaxBytes) throw new Error(`${file.name} is ${fmtSize(file.size)} — the largest file you can select is ${fmtSize(L.rawMaxBytes)}.`);

  if (file.type === "application/pdf") {
    if (file.size > L.pdfMaxBytes) throw new Error(`${file.name} is ${fmtSize(file.size)} — PDFs must be under ${fmtSize(L.pdfMaxBytes)}. Scan at a lower resolution or upload pages as photos.`);
    return { file, name: file.name, before: file.size, after: file.size };
  }

  const img = await loadImage(file);
  const canvas = draw(img, L.imageMaxPx);
  let out: Blob = file;
  // Re-encode unless it is already a small JPEG within the pixel limit.
  const needs = file.type !== "image/jpeg" || file.size > 600 * 1024 || Math.max(img.naturalWidth, img.naturalHeight) > L.imageMaxPx;
  if (needs) {
    for (const q of [0.85, 0.75, 0.65, 0.55]) { out = await toJpeg(canvas, q); if (out.size <= L.imageMaxBytes) break; }
  }
  if (out.size > L.imageMaxBytes) throw new Error(`${file.name} is still ${fmtSize(out.size)} after compression — limit is ${fmtSize(L.imageMaxBytes)}.`);
  const thumb = await toJpeg(draw(img, 360), 0.72);
  const name = needs ? file.name.replace(/\.\w+$/, "") + ".jpg" : file.name;
  return { file: out, name, thumb, w: canvas.width, h: canvas.height, before: file.size, after: out.size };
}
