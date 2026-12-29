import { PRICE_ITEMS } from "./prices";
import type { PriceBook } from "./calc/pricing";

const cell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** Every price item, with your price (blank = still the sample) and the sample for reference. */
export function pricesToCsv(custom: PriceBook, samples: PriceBook): string {
  const rows = [["id", "Item", "Unit", "Your price", "Sample price"].join(",")];
  for (const p of PRICE_ITEMS) {
    const mine = custom[p.key];
    rows.push([p.key, cell(p.name), cell(p.unit), mine === undefined ? "" : mine.toFixed(2), (samples[p.key] ?? p.example).toFixed(2)].join(","));
  }
  return rows.join("\r\n") + "\r\n";
}

/** Split one CSV line, honouring quotes. */
function splitLine(line: string): string[] {
  const out: string[] = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/**
 * Read a price list back: rows matched by id, or else by item name (case-insensitive).
 * The price is the "Your price" column, or the first number after the id/name. Blank prices are skipped.
 */
export function csvToPrices(text: string): { prices: PriceBook; matched: number; skipped: number } {
  const byName = new Map(PRICE_ITEMS.map((p) => [p.name.toLowerCase(), p.key]));
  const keys = new Set(PRICE_ITEMS.map((p) => p.key));
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const header = lines.length ? splitLine(lines[0]).map((h) => h.toLowerCase()) : [];
  const priceCol = header.indexOf("your price");
  const prices: PriceBook = {};
  let matched = 0, skipped = 0;
  for (const line of lines.slice(header.includes("id") || header.includes("item") ? 1 : 0)) {
    const cols = splitLine(line);
    const key = cols.find((c) => keys.has(c)) ?? byName.get((cols[1] ?? cols[0] ?? "").toLowerCase()) ?? byName.get((cols[0] ?? "").toLowerCase());
    const raw = priceCol >= 0 ? cols[priceCol] : cols.slice(1).find((c) => /^\$?\d+(\.\d+)?$/.test(c));
    const num = raw ? parseFloat(raw.replace(/^\$/, "")) : NaN;
    if (key && Number.isFinite(num) && num >= 0 && num <= 1e6) { prices[key] = Math.round(num * 100) / 100; matched++; }
    else if (raw) skipped++; // a blank price just means "keep the sample"
  }
  return { prices, matched, skipped };
}
