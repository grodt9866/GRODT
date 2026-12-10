"use client";
/**
 * Lead tracker for Open jobs: where you stand with each lead (Saved → Contacted → Bid → Won/Lost),
 * a note, the job you started for it, and which leads are new since your last visit.
 * Stored on this device only (no accounts yet), through lib/storage like everything else.
 */
import { readJSON, useStored, writeJSON } from "./storage";
import type { JobStatus } from "./jobs";
import type { PlanFacts } from "./leadBid";

export type LeadStatus = "saved" | "contacted" | "bid" | "won" | "lost";
export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "saved", label: "Saved" }, { value: "contacted", label: "Contacted" }, { value: "bid", label: "Bid sent" },
  { value: "won", label: "Won" }, { value: "lost", label: "Lost" },
];
export const statusLabel = (s: LeadStatus) => LEAD_STATUSES.find((x) => x.value === s)?.label ?? s;

/** What we keep of a lead so it still shows after it drops off the city's list (permit issued, or too old). */
export interface LeadSnapshot {
  addr: string; place: string; cost: number; sqft?: number; desc: string; url?: string;
  filed?: string; issued?: string; trades: string[]; gc?: string;
  facts?: PlanFacts; isNew?: boolean;
}
export interface TrackedLead {
  key: string;
  city: string;
  status: LeadStatus;
  note?: string;
  /** The job started from this lead with "Bid it". */
  jobId?: string;
  added: string;
  /** When the status last changed. */
  at: string;
  snap: LeadSnapshot;
}
export type Tracker = Record<string, TrackedLead>;

const KEY = "lead-tracker";
export const leadKey = (city: string, id: string) => `${city}:${id}`;

/** Status after the linked job moves on: a sent quote means bid; won, paid or lost close it out. */
export function withJobStatus(status: LeadStatus, job?: JobStatus): LeadStatus {
  if (job === "won" || job === "paid") return "won";
  if (job === "lost") return "lost";
  if (job === "sent" && (status === "saved" || status === "contacted")) return "bid";
  return status;
}

export const trackerRepo = {
  all: (): Tracker => readJSON<Tracker>(KEY, {}),
  /** Track a lead, or update one already tracked. Status only moves when given. */
  upsert(key: string, city: string, snap: LeadSnapshot, patch: Partial<Pick<TrackedLead, "status" | "note" | "jobId">>): TrackedLead {
    const all = trackerRepo.all();
    const now = new Date().toISOString();
    const prev = all[key];
    const next: TrackedLead = {
      key, city, added: prev?.added ?? now, status: patch.status ?? prev?.status ?? "saved",
      at: patch.status && patch.status !== prev?.status ? now : prev?.at ?? now,
      note: patch.note ?? prev?.note, jobId: patch.jobId ?? prev?.jobId, snap: { ...prev?.snap, ...snap },
    };
    writeJSON(KEY, { ...all, [key]: next });
    return next;
  },
  remove(key: string) {
    const { [key]: _gone, ...rest } = trackerRepo.all();
    void _gone;
    writeJSON(KEY, rest);
  },
};

export function useTracker() {
  const [tracker, , loaded] = useStored<Tracker>(KEY, {});
  return { tracker, loaded };
}

/**
 * "New since your last visit", per city. The baseline only moves when the city's list is
 * refreshed (once a day), so badges stay put however often you open the page that day.
 */
export interface SeenState { updated: string; ids: string[]; prev: string[] | null }
export function advanceSeen(seen: SeenState | null | undefined, updated: string, ids: string[]): { next: SeenState; baseline: Set<string> | null } {
  if (!seen || !Array.isArray(seen.ids)) return { next: { updated, ids, prev: null }, baseline: null };
  if (seen.updated === updated) return { next: seen, baseline: seen.prev ? new Set(seen.prev) : null };
  return { next: { updated, ids, prev: seen.ids }, baseline: new Set(seen.ids) };
}
export const seenKey = (city: string) => `leads-seen:${city}`;
