import { calcBid, type BidResult } from "./calc/bid";
import { priceLines, type PriceBook } from "./calc/pricing";
import type { MaterialLine } from "./calc/types";
import type { Job } from "./jobs";

export interface QuoteMaterial { name: string; qty: number; unit: string }

/** Everything about a job's money in one pure function (used by screen + PDF). */
export function jobTotals(job: Job, prices: PriceBook) {
  const all: MaterialLine[] = job.items.flatMap((i) => i.lines);
  const { total: materialsSubtotal } = priceLines(all, prices);
  const bid: BidResult = calcBid({ ...job.bid, materialsSubtotal });

  // Combine the same material across items for the client's list.
  const merged = new Map<string, QuoteMaterial>();
  for (const l of all) {
    if (l.qty <= 0) continue;
    const m = merged.get(l.priceKey);
    if (m) m.qty = Math.round((m.qty + l.qty) * 100) / 100;
    else merged.set(l.priceKey, { name: l.name, qty: l.qty, unit: l.unit });
  }
  return { materialsSubtotal, bid, materials: [...merged.values()] };
}

export function defaultScope(job: Job): string {
  if (!job.items.length) return "";
  return "Furnish materials and labor for:\n" + job.items.map((i) => `• ${i.title}`).join("\n");
}
