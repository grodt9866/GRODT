"use client";
import type { MaterialLine, Stat } from "./calc/types";
import type { BidInput } from "./calc/bid";
import { readJSON, useStored, writeJSON } from "./storage";
import type { BidRequest, ReceivedBid } from "./bids";

export type CalculatorId = "drywall" | "paint" | "concrete" | "framing" | "roofing";

/** A snapshot of one calculator result saved to a job. */
export interface JobItem {
  id: string;
  calculator: CalculatorId;
  title: string;
  inputs: Record<string, unknown>;
  lines: MaterialLine[];
  stats: Stat[];
  addedAt: string;
}

export interface CustomLine {
  id: string; name: string; amount: number; kind: "sub" | "allowance" | "other" | "labor";
  /** Labor lines only: hours × rate (amount is kept in step). */
  hours?: number; rate?: number;
  /** Subs and allowances only: pass to the client at cost (no overhead or markup). */
  atCost?: boolean;
}

export type BidSettings = Omit<BidInput, "materialsSubtotal" | "subs"> & {
  depositPct: number;
  /** Subcontractors, allowances and anything else, added to job cost. */
  lines?: CustomLine[];
  /** Show a materials / labor split on the client quote. */
  showBreakdown?: boolean;
  laborUnit?: string;
};

/** A material the calculators don't cover (vanity, insulation, permit set…), priced by hand. */
export interface ExtraMaterial { id: string; name: string; qty: number; unit: string; price: number }

export type JobStatus = "draft" | "sent" | "won" | "paid" | "lost";
export const JOB_STATUSES: { value: JobStatus; label: string }[] = [
  { value: "draft", label: "Draft" }, { value: "sent", label: "Sent" }, { value: "won", label: "Won" }, { value: "paid", label: "Paid" }, { value: "lost", label: "Lost" },
];

export interface Job {
  id: string;
  name: string;
  client: string;
  address: string;
  scope: string;
  status?: JobStatus;
  createdAt: string;
  updatedAt: string;
  items: JobItem[];
  bid: BidSettings;
  /** Asking other contractors to bid on (part of) this job. */
  /** Only the fields the user set; the rest come from the job each time. */
  bidRequest?: Partial<BidRequest>;
  bidsIn?: ReceivedBid[];
  /** Hand-entered materials, taxed and listed like calculator materials. */
  extras?: ExtraMaterial[];
  /** Doing the work yourself: the job shows your materials cost instead of a bid price. */
  diy?: boolean;
  /** Optional progress payments between the deposit and the final payment. */
  payments?: PaymentStep[];
  /** Invoices sent for this job (deposit, progress, final or custom). */
  invoices?: import("./invoice").Invoice[];
  /** Scope changes agreed after the quote went out, numbered in order. */
  changeOrders?: ChangeOrder[];
  /** Suggested schedule from the Estimator: dated phases from a start date. */
  /** The open public contract this job prices (from the Bids tab). */
  contract?: { id: string; url: string; due: string };
  timeline?: { start: string; finish: string; phases: { name: string; start: string; end: string; days: number; wait?: string }[] };
  /** Prices frozen when the quote was sent, so editing Prices later doesn't change a sent bid. */
  priceLock?: { at: string; prices: Record<string, number>; fromSamples?: boolean; /** Bid price on the last quote sent. */ total?: number };
}

/** A progress payment: % of the bid due at a named stage (e.g. "Drywall hung"). */
export interface PaymentStep { id: string; name: string; pct: number }

/** A priced scope change after the quote was sent. amount is the client price; negative for a credit. */
export interface ChangeOrder {
  id: string;
  number: number;
  title: string;
  description: string;
  amount: number;
  createdAt: string;
}

export const DEFAULT_BID: BidSettings = {
  taxPct: 8, laborHours: 0, laborRate: 65, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 10, markupPct: 20, depositPct: 30,
};

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const KEY = "jobs";

/** Repository: the only place that knows jobs live in localStorage. */
export const jobsRepo = {
  list: (): Job[] => { const v = readJSON<unknown>(KEY, []); return Array.isArray(v) ? (v as Job[]) : []; },
  get: (id: string) => jobsRepo.list().find((j) => j.id === id),
  /** Update a job. A job deleted meanwhile (e.g. in another tab) stays deleted unless `insert`. */
  save(job: Job, insert = false) {
    const all = jobsRepo.list();
    const next = { ...job, updatedAt: new Date().toISOString() };
    const i = all.findIndex((j) => j.id === job.id);
    if (i >= 0) all[i] = next;
    else if (insert) all.unshift(next);
    else return next;
    writeJSON(KEY, all);
    return next;
  },
  /** A fresh draft copy: same items, bid and scope; no sent-quote lock, change orders or received bids. */
  duplicate(job: Job): Job {
    const now = new Date().toISOString();
    const { priceLock: _l, changeOrders: _c, bidsIn: _b, invoices: _i, ...rest } = job;
    void _l; void _c; void _b; void _i;
    return jobsRepo.save({
      ...rest, id: newId(), name: `${job.name} (copy)`.slice(0, 300), status: "draft", createdAt: now, updatedAt: now,
      items: job.items.map((i) => ({ ...i, id: newId() })), extras: job.extras?.map((e) => ({ ...e, id: newId() })),
    }, true);
  },
  remove(id: string) {
    writeJSON(KEY, jobsRepo.list().filter((j) => j.id !== id));
    // The job's project records (drawings, RFIs, logs, photos…) go with it.
    import("./pm/store").then((m) => m.pm.removeProject(id)).catch(() => undefined);
  },
  create(fields: Pick<Job, "name" | "client" | "address">): Job {
    const now = new Date().toISOString();
    // Jobs are the one thing worth keeping: ask the browser not to clear this site's storage when space runs low.
    if (typeof navigator !== "undefined") navigator.storage?.persist?.().catch(() => undefined);
    return jobsRepo.save({ id: newId(), ...fields, scope: "", status: "draft", createdAt: now, updatedAt: now, items: [], bid: { ...DEFAULT_BID } }, true);
  },
  /** Returns false if the job no longer exists (e.g. deleted in another tab). */
  addItem(jobId: string, item: Omit<JobItem, "id" | "addedAt">): boolean {
    const job = jobsRepo.get(jobId);
    if (!job) return false;
    jobsRepo.save({ ...job, items: [...job.items, { ...item, id: newId(), addedAt: new Date().toISOString() }] });
    return true;
  },
};

export function useJobs() {
  const [raw, , loaded] = useStored<Job[]>(KEY, []);
  return { jobs: Array.isArray(raw) ? raw : [], loaded };
}
