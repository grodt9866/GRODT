"use client";
/**
 * Reading plan files in the browser: PDF pages through pdf.js (loaded only on the plan
 * screens), photos and scans as they are. Nothing leaves the device.
 */
import { guessSheetInfo, type TextItem } from "./sheets";
import { BASE_PATH } from "./brand";

type PdfJs = typeof import("pdfjs-dist");
type PdfDoc = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;

let lib: Promise<PdfJs> | null = null;
function pdfjs(): Promise<PdfJs> {
  lib ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((m) => {
    const p = m as unknown as PdfJs;
    p.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
    return p;
  });
  return lib;
}

export const MAX_FILE_BYTES = 150_000_000;
export const MAX_PAGES = 300;

export async function openPdf(blob: Blob): Promise<PdfDoc> {
  const p = await pdfjs();
  const data = new Uint8Array(await blob.arrayBuffer());
  return p.getDocument({
    data,
    // Copied into public/pdfjs by scripts/copy-pdfjs.mjs; served (and cached offline) with the app.
    standardFontDataUrl: `${BASE_PATH}/pdfjs/standard_fonts/`,
    wasmUrl: `${BASE_PATH}/pdfjs/wasm/`,
  }).promise;
}

/** Free the PDF's memory and worker. */
export const closePdf = (doc: PdfDoc) => doc.loadingTask.destroy().catch(() => undefined);

export interface PageInfo { width: number; height: number; number: string | null; title: string | null }

/** Size (PDF points, as viewed) and a guessed sheet number and title for one page (0-based). */
export async function pdfPageInfo(doc: PdfDoc, index: number): Promise<PageInfo> {
  const page = await doc.getPage(index + 1);
  const vp = page.getViewport({ scale: 1 });
  let guess: { number: string | null; title: string | null } = { number: null, title: null };
  try {
    const text = await page.getTextContent();
    const items: TextItem[] = [];
    for (const it of text.items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const [a, b, , , e, f] = it.transform as number[];
      const [vx, vy] = vp.convertToViewportPoint(e, f);
      items.push({ str: it.str, x: vx, y: vp.height - vy, size: Math.hypot(a, b) || it.height || 0 });
    }
    guess = guessSheetInfo(items, vp.width, vp.height);
  } catch { /* scanned sheets have no text; the user names them */ }
  page.cleanup();
  return { width: vp.width, height: vp.height, ...guess };
}

function canvasBlob(canvas: HTMLCanvasElement, type = "image/jpeg", quality = 0.9): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't draw the sheet."))), type, quality));
}

/** Biggest canvas iPhones will draw (about 16.7 million pixels), with headroom. */
const MAX_PIXELS = 16_000_000;
const MAX_SIDE = 8000;

/** Render a PDF page to an image. `targetWidth` for thumbnails; otherwise as sharp as the device allows. */
export async function renderPdfPage(doc: PdfDoc, index: number, targetWidth?: number): Promise<Blob> {
  const page = await doc.getPage(index + 1);
  const base = page.getViewport({ scale: 1 });
  const scale = targetWidth
    ? targetWidth / base.width
    : Math.min(4, Math.sqrt(MAX_PIXELS / (base.width * base.height)), MAX_SIDE / Math.max(base.width, base.height));
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn't draw the sheet.");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
  page.cleanup();
  const blob = await canvasBlob(canvas, "image/jpeg", targetWidth ? 0.8 : 0.92);
  canvas.width = canvas.height = 0; // free memory right away on phones
  return blob;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't open that image."));
    img.src = src;
  });
}

/** Size of a photo or scan as shown (phone photos are turned upright by the browser). */
export async function imageInfo(blob: Blob): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try { const img = await loadImage(url); return { width: img.naturalWidth, height: img.naturalHeight }; }
  finally { URL.revokeObjectURL(url); }
}

export async function imageThumb(blob: Blob, targetWidth = 360): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const s = Math.min(1, targetWidth / img.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * s)); canvas.height = Math.max(1, Math.round(img.naturalHeight * s));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await canvasBlob(canvas, "image/jpeg", 0.8);
  } finally { URL.revokeObjectURL(url); }
}

export const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
export const isImage = (f: File) => /^image\/(png|jpe?g|webp|gif|heic|heif)$/.test(f.type) || /\.(png|jpe?g|webp|gif)$/i.test(f.name);
