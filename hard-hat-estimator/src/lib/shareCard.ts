"use client";
/**
 * Story-sized (1080×1920) estimate image in the Hard Hat Facts carousel style,
 * for sharing to Instagram/TikTok stories. Quantities only — no prices, since
 * prices may be examples.
 */
import type { MaterialLine } from "./calc/types";
import { BRAND } from "./brand";

const W = 1080, H = 1920, Y = "#F5B700", K = "#111111";

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function hat(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = (d: string, fill: string) => { ctx.fillStyle = fill; ctx.fill(new Path2D(d)); };
  p("M14 76 Q14 28 60 24 Q106 28 106 76 Z", K);
  p("M18 74 Q20 32 60 28 Q100 32 102 74 Z", "#ffd23f");
  p("M52 28 Q60 22 68 28 L66 72 L54 72 Z", "#e0a400");
  ctx.fillStyle = K; ctx.beginPath(); ctx.roundRect(4, 72, 112, 12, 6); ctx.fill();
  ctx.fillStyle = "#e0a400"; ctx.beginPath(); ctx.roundRect(8, 73, 104, 8, 4); ctx.fill();
  ctx.restore();
}

export async function makeShareCard(opts: { title: string; subtitle: string; lines: MaterialLine[] }): Promise<Blob> {
  await Promise.all([
    document.fonts.load('150px "Anton"'), document.fonts.load('800 40px "Archivo"'), document.fonts.load('600 40px "Archivo"'),
  ]).catch(() => undefined);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;

  // Background
  ctx.fillStyle = "#0E0E0E"; ctx.fillRect(0, 0, W, H);

  // Yellow hero with hazard stripe
  const heroH = 560;
  ctx.fillStyle = Y; ctx.fillRect(0, 0, W, heroH);
  ctx.save(); ctx.beginPath(); ctx.rect(0, heroH - 36, W, 36); ctx.clip();
  ctx.fillStyle = K;
  for (let x = -80; x < W + 80; x += 56) { ctx.beginPath(); ctx.moveTo(x, heroH); ctx.lineTo(x + 28, heroH); ctx.lineTo(x + 64, heroH - 36); ctx.lineTo(x + 36, heroH - 36); ctx.fill(); }
  ctx.restore();
  hat(ctx, 790, 70, 2.1);

  ctx.fillStyle = K; ctx.textBaseline = "alphabetic";
  ctx.font = '800 38px "Archivo", sans-serif';
  ctx.fillText("HARD HAT ESTIMATOR", 72, 120);
  ctx.font = '150px "Anton", Impact, sans-serif';
  ctx.fillText(opts.title.toUpperCase(), 66, 300);
  ctx.font = '600 40px "Archivo", sans-serif';
  wrap(ctx, opts.subtitle, 880).slice(0, 2).forEach((l, i) => ctx.fillText(l, 72, 380 + i * 52));

  // What to buy
  let y = heroH + 130;
  ctx.fillStyle = "#B4B0A6"; ctx.font = '800 34px "Archivo", sans-serif';
  ctx.fillText("WHAT TO BUY", 72, y);
  y += 40;
  const rows = opts.lines.filter((l) => l.qty > 0).slice(0, 6);
  const rowH = Math.min(170, (1500 - y) / Math.max(rows.length, 1));
  for (const l of rows) {
    ctx.strokeStyle = "#2C2C2C"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(72, y); ctx.lineTo(W - 72, y); ctx.stroke();
    const mid = y + rowH / 2;
    ctx.fillStyle = Y; ctx.font = '110px "Anton", Impact, sans-serif'; ctx.textBaseline = "middle";
    const q = String(l.qty);
    ctx.fillText(q, 72, mid + 6);
    const qx = 72 + Math.max(ctx.measureText(q).width, 140) + 36;
    ctx.fillStyle = "#F2F0EA"; ctx.font = '700 46px "Archivo", sans-serif';
    ctx.fillText(l.name, qx, mid - 22);
    ctx.fillStyle = "#B4B0A6"; ctx.font = '600 34px "Archivo", sans-serif';
    ctx.fillText(l.qty === 1 ? l.unit : `${l.unit}s`, qx, mid + 30);
    y += rowH;
    ctx.textBaseline = "alphabetic";
  }

  // Footer: follow bar like the carousel's last slide
  const fy = 1560;
  ctx.fillStyle = "#F2F0EA"; ctx.font = '64px "Anton", Impact, sans-serif';
  wrap(ctx, BRAND.followLine.toUpperCase(), W - 144).slice(0, 2).forEach((l, i) => ctx.fillText(l, 72, fy + i * 76));
  ctx.fillStyle = Y; ctx.fillRect(0, H - 190, W, 110);
  ctx.fillStyle = K; ctx.font = '800 40px "Archivo", sans-serif'; ctx.textBaseline = "middle";
  ctx.fillText("FREE ESTIMATOR APP: LINK IN BIO", 72, H - 135);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#85817A"; ctx.font = '600 26px "Archivo", sans-serif';
  ctx.fillText("Estimate for planning only. Check plans, local code and manufacturer instructions.", 72, H - 34);

  return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("render failed"))), "image/png"));
}
