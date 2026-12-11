/**
 * Getting timecards from a worker's phone to the contractor without a backend:
 *  1. The contractor sends each worker an invite link (worker id, name and open jobs in the
 *     #hash, so nothing reaches a server).
 *  2. The worker logs days on their phone and taps Send, which shares a timecard file
 *     (entries + photos + videos) by text, email or AirDrop.
 *  3. The contractor opens the file in the Crew tab; entries land as "submitted".
 * With accounts (v2) steps 2-3 become an automatic sync and this file goes away.
 */
import type { EntryStatus, MediaRef, MyProfile, TimeEntry, Worker, WorkerKind } from "./types";
import { isYmd } from "./pay";

/* ---------- Invite link ---------- */

const b64url = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function inviteHash(w: Pick<Worker, "id" | "name" | "kind">, company: string, jobs: { id: string; name: string }[]): string {
  return "join=" + b64url(JSON.stringify({ v: 1, w: w.id, n: w.name, k: w.kind, c: company, j: jobs.slice(0, 30).map((j) => [j.id, j.name.slice(0, 80)]) }));
}

export function readInvite(hash: string): MyProfile | null {
  const m = /(?:^#?|&)join=([A-Za-z0-9_-]+)/.exec(hash);
  if (!m) return null;
  try {
    const o = JSON.parse(unb64url(m[1]));
    if (!o || o.v !== 1 || !str(o.w, 100) || !str(o.n, 200)) return null;
    const jobs = Array.isArray(o.j) ? o.j.filter((x: unknown) => Array.isArray(x) && str(x[0], 100) && str(x[1], 300)).map((x: string[]) => ({ id: x[0], name: x[1] })) : [];
    return { workerId: o.w, name: o.n, kind: o.k === "sub" ? "sub" : "employee", company: str(o.c, 300) ? o.c : undefined, jobs };
  } catch { return null; }
}

/* ---------- Timecard file ---------- */

export interface TimecardFile {
  app: "hard-hat-estimator";
  kind: "timecard";
  version: 1;
  sentAt: string;
  worker: { id: string; name: string; kind: WorkerKind };
  entries: TimeEntry[];
  /** MediaRef.id -> data URL. Media that didn't fit is left out (its ref is dropped too). */
  media: Record<string, string>;
}

export const MAX_TIMECARD_BYTES = 300 * 1024 * 1024;

function str(x: unknown, max = 5000): x is string { return typeof x === "string" && x.length <= max; }
const optStr = (x: unknown, max = 5000) => x === undefined || str(x, max);
const optNum = (x: unknown) => x === undefined || (typeof x === "number" && Number.isFinite(x) && x >= 0 && x < 1e7);
const STATUSES: EntryStatus[] = ["draft", "submitted", "approved", "returned"];

function isMediaRef(m: unknown): m is MediaRef {
  const o = m as MediaRef;
  return !!o && typeof o === "object" && str(o.id, 100) && (o.kind === "photo" || o.kind === "video") && str(o.type, 100) && str(o.name, 300) && optNum(o.size);
}

/** An entry has to look like one all the way down, or the screens could crash on it. */
export function isEntry(e: unknown): e is TimeEntry {
  const o = e as TimeEntry;
  return !!o && typeof o === "object" && str(o.id, 100) && str(o.workerId, 100) && str(o.workerName, 300) && isYmd(o.date)
    && optStr(o.jobId, 100) && optStr(o.jobName, 300) && optStr(o.start, 5) && optStr(o.end, 5) && optNum(o.breakMin) && optNum(o.hours) && optNum(o.amount)
    && str(o.workDone, 10000) && str(o.accomplished, 10000) && optStr(o.notes, 10000) && Array.isArray(o.media) && o.media.length <= 60 && o.media.every(isMediaRef)
    && STATUSES.includes(o.status) && optStr(o.reviewNote, 2000) && optNum(o.rate) && optStr(o.payId, 100) && str(o.createdAt, 40) && str(o.updatedAt, 40);
}

export function isWorker(w: unknown): w is Worker {
  const o = w as Worker;
  return !!o && typeof o === "object" && str(o.id, 100) && str(o.name, 300) && (o.kind === "employee" || o.kind === "sub") && optNum(o.rate) && typeof o.rate === "number"
    && optStr(o.role, 200) && optStr(o.company, 300) && optStr(o.phone, 50) && optStr(o.email, 300) && optStr(o.payMethod, 20)
    && optStr(o.venmo, 100) && optStr(o.cashApp, 100) && optStr(o.zelle, 300) && (o.inactive === undefined || typeof o.inactive === "boolean");
}

export function parseTimecard(text: string): TimecardFile {
  let o: TimecardFile;
  try { o = JSON.parse(text); } catch { throw new Error("That file isn't a timecard from Hard Hat Estimator."); }
  if (!o || o.app !== "hard-hat-estimator" || o.kind !== "timecard" || !o.worker || !str(o.worker.id, 100) || !str(o.worker.name, 300) || !Array.isArray(o.entries)) {
    throw new Error("That file isn't a timecard from Hard Hat Estimator.");
  }
  const entries = o.entries.filter(isEntry).slice(0, 2000);
  if (!entries.length) throw new Error("That timecard has no days in it.");
  const media: Record<string, string> = {};
  if (o.media && typeof o.media === "object") {
    for (const [k, v] of Object.entries(o.media)) if (str(k, 100) && typeof v === "string" && /^data:(image|video)\/[\w.+-]+;base64,/.test(v)) media[k] = v;
  }
  return { ...o, worker: { id: o.worker.id, name: o.worker.name.trim(), kind: o.worker.kind === "sub" ? "sub" : "employee" }, entries, media };
}

/** Which worker on this device the file belongs to: same id, else same name, else a new one. */
export function matchWorker(workers: Worker[], w: TimecardFile["worker"]): { id: string } | { create: true } {
  const byId = workers.find((x) => x.id === w.id);
  if (byId) return { id: byId.id };
  const key = w.name.trim().toLowerCase();
  const byName = workers.find((x) => x.name.trim().toLowerCase() === key);
  return byName ? { id: byName.id } : { create: true };
}

/**
 * Merge a worker's entries into the contractor's list. New and changed days come in as
 * "submitted"; days already approved or paid here are kept as they are (resending can't change pay).
 */
export function mergeEntries(existing: TimeEntry[], incoming: TimeEntry[], workerId: string, workerName: string, mediaKept: Set<string>) {
  const have = new Map(existing.map((e) => [e.id, e]));
  const save: TimeEntry[] = [];
  let added = 0, updated = 0, locked = 0, same = 0;
  const now = new Date().toISOString();
  for (const inc of incoming) {
    if (inc.status === "draft") continue;
    const cur = have.get(inc.id);
    if (cur && (cur.status === "approved" || cur.payId)) { locked++; continue; }
    if (cur && cur.updatedAt === inc.updatedAt && cur.status === "submitted") { same++; continue; }
    const { rate: _r, payId: _p, reviewNote: _n, approvedAt: _a, ...rest } = inc;
    void _r; void _p; void _n; void _a;
    save.push({ ...rest, workerId, workerName, status: "submitted", submittedAt: inc.submittedAt ?? now, media: inc.media.filter((m) => mediaKept.has(m.id)) });
    if (cur) updated++; else added++;
  }
  return { save, added, updated, locked, same };
}
