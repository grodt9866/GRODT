import { calcBid, type BidResult } from "./calc/bid";
import { priceLines, type PriceBook } from "./calc/pricing";
import type { MaterialLine } from "./calc/types";
import type { Job } from "./jobs";

export interface QuoteMaterial { name: string; qty: number; unit: string }

/** Prices frozen on a sent quote. A $0 entry means "had no price" and never overrides a real price set later. */
export function lockedPrices(job: Job): PriceBook {
  return Object.fromEntries(Object.entries(job.priceLock?.prices ?? {}).filter(([, v]) => Number.isFinite(v) && v > 0));
}

/** Everything about a job's money in one pure function (used by screen + PDF). */
export function jobTotals(job: Job, prices: PriceBook) {
  const all: MaterialLine[] = job.items.flatMap((i) => i.lines);
  // A sent quote keeps the prices it went out with.
  const { total: calcMaterials } = priceLines(all, job.priceLock ? { ...prices, ...lockedPrices(job) } : prices);
  const extras = (job.extras ?? []).filter((e) => e.qty > 0 && e.price >= 0);
  const extrasTotal = extras.reduce((t, e) => t + Math.round(e.qty * e.price * 100) / 100, 0);
  const materialsSubtotal = Math.round((calcMaterials + extrasTotal) * 100) / 100;
  const ok = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
  const lines = job.bid?.lines ?? [];
  const subs = lines.filter((l) => l.kind !== "labor").reduce((t, l) => t + ok(l.amount), 0);
  const extraLabor = lines.filter((l) => l.kind === "labor").reduce((t, l) => t + Math.round(ok(l.hours ?? 0) * ok(l.rate ?? 0) * 100) / 100, 0);
  const subsAtCost = lines.filter((l) => l.kind !== "labor" && l.atCost).reduce((t, l) => t + ok(l.amount), 0);
  const bid: BidResult = calcBid({ ...job.bid, materialsSubtotal, subs, subsAtCost, extraLabor });

  // Combine the same material across items for the client's list.
  const merged = new Map<string, QuoteMaterial>();
  for (const l of all) {
    if (l.qty <= 0) continue;
    const m = merged.get(l.priceKey);
    if (m) m.qty = Math.round((m.qty + l.qty) * 100) / 100;
    else merged.set(l.priceKey, { name: l.name, qty: l.qty, unit: l.unit });
  }
  for (const e of extras) merged.set(`extra-${e.id}`, { name: e.name.trim() || "Other material", qty: e.qty, unit: e.unit.trim() || "ea" });
  return { materialsSubtotal, bid, materials: [...merged.values()] };
}

export function defaultScope(job: Job): string {
  if (!job.items.length) return "";
  return "Furnish materials and labor for:\n" + job.items.map((i) => `• ${i.title}`).join("\n");
}

/**
 * Client-safe split of the total: overhead and profit are spread across both parts in proportion,
 * so the client sees materials vs labor & everything else, never your markup.
 */
export function clientSplit(bid: BidResult): { materials: number; rest: number } {
  if (bid.jobCost <= 0) return { materials: 0, rest: bid.bid };
  const materials = Math.round(bid.bid * (bid.materialsWithTax / bid.jobCost) * 100) / 100;
  return { materials, rest: Math.round((bid.bid - materials) * 100) / 100 };
}

const csvCell = (v: string | number) => {
  const s = String(v);
  // Quote anything with commas, quotes or line breaks; neutralise leading = + - @ so spreadsheets don't run it as a formula.
  const safe = /^[=+\-@]/.test(s) && typeof v === "string" ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** Supplier-ready materials list (your costs, not the client price) as CSV. */
export function materialsCsv(job: Job, prices: PriceBook): string {
  const book = job.priceLock ? { ...prices, ...lockedPrices(job) } : prices;
  const rows = new Map<string, { name: string; qty: number; unit: string; price: number }>();
  for (const l of job.items.flatMap((i) => i.lines)) {
    if (l.qty <= 0) continue;
    const r = rows.get(l.priceKey);
    if (r) r.qty = Math.round((r.qty + l.qty) * 100) / 100;
    else rows.set(l.priceKey, { name: l.name, qty: l.qty, unit: l.unit, price: book[l.priceKey] ?? 0 });
  }
  for (const e of job.extras ?? []) if (e.qty > 0) rows.set(`extra-${e.id}`, { name: e.name.trim() || "Other material", qty: e.qty, unit: e.unit.trim() || "ea", price: e.price });
  const lines = [["Item", "Qty", "Unit", "Unit price", "Total"].join(",")];
  let total = 0;
  for (const r of rows.values()) {
    const cost = Math.round(r.qty * r.price * 100) / 100;
    total += cost;
    lines.push([r.name, r.qty, r.unit, r.price.toFixed(2), cost.toFixed(2)].map(csvCell).join(","));
  }
  lines.push(["Materials total (before tax)", "", "", "", (Math.round(total * 100) / 100).toFixed(2)].map(csvCell).join(","));
  return lines.join("\r\n") + "\r\n";
}
