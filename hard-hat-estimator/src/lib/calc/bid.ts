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
  /** "hourly" (default): hours × rate. "unit": quantity × price per unit (e.g. 584 sq ft × $1.25). */
  laborMode?: "hourly" | "unit";
  laborQty?: number;
  laborUnitRate?: number;
  /** Round the bid UP to this many dollars (1, 10, 100…); the extra goes to profit. 0 or unset = to the cent. */
  roundTo?: number;
  /** Extra crews or trades priced by the hour (labor lines), added to labor. */
  extraLabor?: number;
  /** Subcontractors, allowances and other custom lines, summed. */
  subs?: number;
  /** The part of `subs` passed to the client at cost: in job cost, but no overhead or markup on it. */
  subsAtCost?: number;
}

export interface BidResult {
  materials: number;
  tax: number;
  materialsWithTax: number;
  labor: number;
  other: number;
  subs: number;
  jobCost: number;
  overhead: number;
  profit: number;
  bid: number;
  /** profit / bid, as a fraction (0.1667 = 16.67%). */
  margin: number;
}

/**
 * job cost = materials w/ tax + labor + other + subs/custom lines
 * overhead = job cost × OH%
 * profit   = (job cost + overhead) × markup%
 * bid      = job cost + overhead + profit
 */
const cents = (x: number) => Math.round(x * 100) / 100;

/** Every part is rounded to cents first, so the rows on the quote always add up to the total. */
export function calcBid(i: BidInput): BidResult {
  const materials = cents(n(i.materialsSubtotal));
  const tax = cents(materials * (n(i.taxPct) / 100));
  const materialsWithTax = cents(materials + tax);
  const labor = cents((i.laborMode === "unit" ? n(i.laborQty) * n(i.laborUnitRate) : n(i.laborHours) * n(i.laborRate)) + n(i.extraLabor));
  const other = cents(n(i.equipment) + n(i.dumpster) + n(i.permits) + n(i.misc));
  const subs = cents(n(i.subs));
  const jobCost = cents(materialsWithTax + labor + other + subs);
  // Lines passed through at cost carry no overhead or markup.
  const marked = cents(jobCost - Math.min(subs, n(i.subsAtCost)));
  const overhead = cents(marked * (n(i.overheadPct) / 100));
  let profit = cents((marked + overhead) * (n(i.markupPct) / 100));
  let bid = cents(jobCost + overhead + profit);
  const step = n(i.roundTo);
  if (step > 0 && bid > 0) {
    // Integer cents so steps like $0.10 don't pick up float error.
    const stepCents = Math.round(step * 100);
    const rounded = (Math.ceil(Math.round(bid * 100) / stepCents) * stepCents) / 100;
    profit = cents(profit + rounded - bid);
    bid = cents(rounded);
  }
  const margin = bid > 0 ? profit / bid : 0;
  return { materials, tax, materialsWithTax, labor, other, subs, jobCost, overhead, profit, bid, margin };
}

/** Markup is on cost, margin is on price: margin = m / (1 + m). */
export function markupToMargin(markupPct: number): number {
  const m = n(markupPct) / 100;
  return m / (1 + m);
}

/** Deposit due on acceptance and the balance left, rounded to cents. */
export function depositSplit(bid: number, depositPct: number): { deposit: number; balance: number } {
  const deposit = Math.round(n(bid) * (Math.min(100, n(depositPct)) / 100) * 100) / 100;
  return { deposit, balance: Math.round((n(bid) - deposit) * 100) / 100 };
}

export interface PaymentRow { name: string; pct: number; amount: number }

/**
 * Payment schedule: deposit on acceptance, any progress payments (name + % of the bid),
 * then whatever is left on completion. Cents are rounded; the last row takes the remainder so rows sum to the bid.
 */
export function paymentSchedule(bid: number, depositPct: number, steps: { name: string; pct: number }[] = []): PaymentRow[] {
  const total = n(bid);
  const rows: { name: string; pct: number }[] = [];
  let used = 0;
  const add = (name: string, pct: number) => {
    const p = Math.max(0, Math.min(100 - used, n(pct)));
    if (p > 0) { rows.push({ name, pct: p }); used += p; }
  };
  add("Deposit due on acceptance", depositPct);
  for (const s of steps) add(s.name.trim() || "Progress payment", s.pct);
  if (rows.length === 0) return [];
  if (used < 100) rows.push({ name: rows.length === 1 ? "Balance on completion" : "Final payment on completion", pct: Math.round((100 - used) * 100) / 100 });
  let left = Math.round(total * 100);
  return rows.map((r, i) => {
    const cents = i === rows.length - 1 ? left : Math.round(total * r.pct);
    left -= cents;
    return { ...r, amount: cents / 100 };
  });
}
