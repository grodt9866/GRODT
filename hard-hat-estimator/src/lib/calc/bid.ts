import { n } from "./util";

export interface BidInput {
  materialsSubtotal: number;
  taxPct: number;
  laborHours: number;
  laborRate: number;
  equipment: number;
  dumpster: number;
  permits: number;
  misc: number;
  overheadPct: number;
  markupPct: number;
}

export interface BidResult {
  materials: number;
  tax: number;
  materialsWithTax: number;
  labor: number;
  other: number;
  jobCost: number;
  overhead: number;
  profit: number;
  bid: number;
  /** profit / bid, as a fraction (0.1667 = 16.67%). */
  margin: number;
}

/**
 * job cost = materials w/ tax + labor + other
 * overhead = job cost × OH%
 * profit   = (job cost + overhead) × markup%
 * bid      = job cost + overhead + profit
 */
export function calcBid(i: BidInput): BidResult {
  const materials = n(i.materialsSubtotal);
  const tax = materials * (n(i.taxPct) / 100);
  const materialsWithTax = materials + tax;
  const labor = n(i.laborHours) * n(i.laborRate);
  const other = n(i.equipment) + n(i.dumpster) + n(i.permits) + n(i.misc);
  const jobCost = materialsWithTax + labor + other;
  const overhead = jobCost * (n(i.overheadPct) / 100);
  const profit = (jobCost + overhead) * (n(i.markupPct) / 100);
  const bid = jobCost + overhead + profit;
  const margin = bid > 0 ? profit / bid : 0;
  return { materials, tax, materialsWithTax, labor, other, jobCost, overhead, profit, bid, margin };
}

/** Markup is on cost, margin is on price: margin = m / (1 + m). */
export function markupToMargin(markupPct: number): number {
  const m = n(markupPct) / 100;
  return m / (1 + m);
}

/** Deposit due on acceptance and the balance left, rounded to cents. */
export function depositSplit(bid: number, depositPct: number): { deposit: number; balance: number } {
  const deposit = Math.round(n(bid) * (n(depositPct) / 100) * 100) / 100;
  return { deposit, balance: Math.round((n(bid) - deposit) * 100) / 100 };
}
