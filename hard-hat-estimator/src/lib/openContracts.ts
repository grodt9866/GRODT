/**
 * Open public contracts (from public/data/bids.json, refreshed daily by
 * scripts/fetch-bids.mjs) and a suggested bid for each, based on the
 * contractor's own overhead and markup from the Estimator profile.
 * Pure functions: no React, no network.
 */
import type { CalculatorId, Job } from "./jobs";

export type WorkType = "roofing" | "facade" | "concrete" | "paint" | "drywall" | "site" | "mep" | "parks" | "building";

export const WORK_LABEL: Record<WorkType, string> = {
  roofing: "Roofing", facade: "Facade & masonry", concrete: "Concrete & sidewalks", paint: "Painting", drywall: "Interior renovation",
  site: "Streets, sewer & water", mep: "Electrical, HVAC & plumbing", parks: "Parks & playgrounds", building: "General construction",
};
/** Work the Estimator can price line by line. */
export const ESTIMATOR_TRADE: Partial<Record<WorkType, CalculatorId>> = { roofing: "roofing", concrete: "concrete", paint: "paint", drywall: "drywall" };

export interface Estimate { min?: number; max?: number }
export interface OpenContract {
  id: string; city: string; title: string; type: WorkType; agency: string; method: string;
  posted: string;
  /** Bids due; for a project that isn't advertised yet, the planned advertisement date. */
  due: string;
  estimate: Estimate | null; prequalified: boolean; url: string;
  /** County or city the work is in, when the source covers a whole state. */
  place?: string;
  /** "upcoming" = announced, not advertised yet. */
  status?: "open" | "upcoming";
  project?: string;
}
export interface Comparable { n: number; low: number; median: number; high: number; recent: { title: string; amount: number; date: string }[] }
export interface BidsData {
  updated: string;
  cities: Record<string, { name: string; state: string; source: string; updated: string }>;
  contracts: OpenContract[];
  comparables: Record<string, Comparable>;
}

/** The overhead and markup a suggestion assumes before your own numbers are applied. */
export const TYPICAL = { overheadPct: 10, markupPct: 20 };

export interface Suggestion {
  /** What it's based on. */
  basis: "estimate" | "comparables";
  reference: number;
  /** Suggested bid with your overhead and markup. */
  amount: number;
  /** Your margins vs. typical, e.g. 1.05 = 5% higher. */
  factor: number;
  range?: { low: number; high: number; n: number };
}

const round = (n: number) => {
  const step = n >= 1_000_000 ? 10_000 : n >= 100_000 ? 1_000 : 100;
  return Math.round(n / step) * step;
};

/** A range this wide is a qualification list for many jobs, not one job's price. */
export function isListRange(e: Estimate | null): boolean {
  return Boolean(e?.min && e?.max && e.max / e.min > 6);
}

/** Single figure for the agency estimate: the middle of a narrow range, else the stated figure. */
export function estimateFigure(e: Estimate | null): number | null {
  if (!e || isListRange(e)) return null;
  if (e.min && e.max) return Math.round((e.min + e.max) / 2);
  return e.max ?? e.min ?? null;
}

export function suggestBid(c: OpenContract, comps: Record<string, Comparable>, profile: { overheadPct: number; markupPct: number }): Suggestion | null {
  if (c.prequalified || isListRange(c.estimate)) return null;
  const oh = Number.isFinite(profile.overheadPct) ? profile.overheadPct : TYPICAL.overheadPct;
  const mk = Number.isFinite(profile.markupPct) ? profile.markupPct : TYPICAL.markupPct;
  const raw = ((1 + oh / 100) * (1 + mk / 100)) / ((1 + TYPICAL.overheadPct / 100) * (1 + TYPICAL.markupPct / 100));
  const factor = Math.min(1.25, Math.max(0.8, raw));
  const est = estimateFigure(c.estimate);
  const comp = comps[`${c.city}:${c.type}`];
  const range = comp ? { low: comp.low, high: comp.high, n: comp.n } : undefined;
  if (est) return { basis: "estimate", reference: est, amount: round(est * factor), factor, range };
  if (comp) return { basis: "comparables", reference: comp.median, amount: round(comp.median * factor), factor, range };
  return null;
}

export function daysLeft(due: string, today: string): number {
  return Math.round((Date.parse(due.slice(0, 10) + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 86_400_000);
}

export interface ContractFilter { state?: string; city: string; types: WorkType[]; within: number; hidePQL: boolean; hideUpcoming?: boolean }

/** States in the feed, Colorado first (the home market), then by number of contracts. */
export const STATE_NAMES: Record<string, string> = { CO: "Colorado", NY: "New York", CA: "California" };
export function statesIn(data: BidsData): string[] {
  const n: Record<string, number> = {};
  for (const c of data.contracts) { const st = data.cities[c.city]?.state; if (st) n[st] = (n[st] ?? 0) + 1; }
  return Object.keys(n).sort((a, b) => (a === "CO" ? -1 : b === "CO" ? 1 : n[b] - n[a]));
}

export function filterContracts(list: OpenContract[], f: ContractFilter, today: string, cities: BidsData["cities"] = {}): OpenContract[] {
  return list.filter((c) => {
    if (f.state && cities[c.city]?.state !== f.state) return false;
    if (f.hideUpcoming && c.status === "upcoming") return false;
    const left = daysLeft(c.due, today);
    if (left < 0) return false;
    if (f.city && c.city !== f.city) return false;
    if (f.types.length && !f.types.includes(c.type)) return false;
    if (f.within > 0 && left > f.within) return false;
    if (f.hidePQL && (c.prequalified || isListRange(c.estimate))) return false;
    return true;
  }).sort((a, b) => (a.status === "upcoming" ? 1 : 0) - (b.status === "upcoming" ? 1 : 0) || a.due.localeCompare(b.due));
}

/** Official Colorado bid boards for agencies without a feed here. Most Colorado cities post on Rocky Mountain E-Purchasing. */
export const COLORADO_BOARDS: { name: string; url: string; note: string }[] = [
  { name: "Rocky Mountain E-Purchasing System", url: "https://www.bidnetdirect.com/colorado", note: "Most Colorado cities, counties and districts post here: Colorado Springs, Aurora, Fort Collins, Longmont, Lakewood and more. Free vendor registration." },
  { name: "State of Colorado (ColoradoVSS)", url: "https://osc.colorado.gov/spco/solicitations", note: "State agency solicitations" },
  { name: "CDOT bid openings", url: "https://www.codot.gov/business/bidding/future-bidding-opportunities", note: "Highway and bridge lettings. Prequalification required." },
  { name: "Denver", url: "https://www.denvergov.org/Business/Contract-Administration/Current", note: "City and County of Denver bids" },
  { name: "Colorado Springs", url: "https://coloradosprings.gov/solicitations", note: "Open RFPs, RFQs and IFBs" },
  { name: "Boulder County", url: "https://bouldercounty.gov/government/budget-and-finance/procurement/bid-opportunities/", note: "Current solicitations" },
  { name: "Longmont", url: "https://longmontcolorado.gov/purchasing-and-contracts/solicitations-rfps-bids/", note: "Bids and RFPs" },
  { name: "Grand Junction", url: "https://www.gjcity.org/501/Purchasing-Bids", note: "Current projects. Prequalification over $500K." },
];

/** The job you priced for a contract, if any (latest one wins). */
export function jobForContract(jobs: Job[], contractId: string): Job | undefined {
  return jobs.filter((j) => j.contract?.id === contractId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
}

/** Opens the Estimator ready to price this contract. */
export function estimatorLink(c: OpenContract, cityName: string): string {
  const q = new URLSearchParams({ name: c.title.slice(0, 120), area: cityName, contract: c.id, url: c.url, due: c.due, scope: `${c.title}\nAgency: ${c.agency}\nBids due: ${c.due}\nNotice: ${c.url}` });
  const t = ESTIMATOR_TRADE[c.type];
  if (t) q.set("trade", t);
  return `/estimator?${q.toString()}`;
}

export function compactMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 100_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${Math.round(n)}`;
}
