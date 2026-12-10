"use client";
/** Export / import everything this app stores, so jobs survive a lost phone or cleared browser. */
import { readJSON, writeJSON } from "./storage";
import { isEntry, isWorker } from "./crew/transfer";
import { isCrewSettings, isPayment } from "./crew/validate";

const KEYS_PREFIX = "hh:";

export function exportBackup(): Blob {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(KEYS_PREFIX)) data[k.slice(KEYS_PREFIX.length)] = readJSON(k.slice(KEYS_PREFIX.length), null);
  }
  const payload = { app: "hard-hat-estimator", version: 1, exportedAt: new Date().toISOString(), data };
  return new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
}

const MAX_BYTES = 20_000_000;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const isNum = (x: unknown) => typeof x === "number" && Number.isFinite(x);
const isStr = (x: unknown, max = 5000) => typeof x === "string" && x.length <= max;
const optStr = (x: unknown, max = 5000) => x === undefined || isStr(x, max);
/** A job has to look like one all the way down, or the job screen and PDF could crash on it. */
const optBool = (x: unknown) => x === undefined || typeof x === "boolean";

function isBidRequest(r: unknown): boolean {
  return isObj(r) && optStr(r.title, 300) && optStr(r.trade, 100) && optStr(r.area, 200) && optStr(r.due, 20) && optStr(r.notes, 5000)
    && optBool(r.includeQuantities) && (r.sentTo === undefined || (Array.isArray(r.sentTo) && r.sentTo.length <= 500 && r.sentTo.every((x) => isStr(x, 100))));
}

function isReceivedBid(b: unknown): boolean {
  return isObj(b) && isStr(b.id, 100) && isNum(b.amount) && optStr(b.from, 300) && optStr(b.phone, 50) && optStr(b.email, 300)
    && (b.days === undefined || isNum(b.days)) && optStr(b.start, 40) && optStr(b.license, 100) && optBool(b.insured)
    && optStr(b.notes, 5000) && optStr(b.at, 40) && optBool(b.accepted);
}

function isJob(j: unknown): boolean {
  if (!isObj(j) || !isStr(j.id, 100) || !isStr(j.name, 300) || !Array.isArray(j.items) || j.items.length > 200) return false;
  if (!optStr(j.client, 300) || !optStr(j.address, 500) || !optStr(j.scope, 20000)) return false;
  if (!isObj(j.bid)) return false;
  if (isObj(j.bid) && Object.entries(j.bid).some(([k, x]) => k !== "lines" && k !== "laborMode" && k !== "laborUnit" && k !== "showBreakdown" && !isNum(x))) return false;
  if (isObj(j.bid) && j.bid.lines !== undefined && !(Array.isArray(j.bid.lines) && j.bid.lines.every((l) => isObj(l) && isStr(l.id, 100) && isStr(l.name, 300) && isNum(l.amount)
    && (l.hours === undefined || isNum(l.hours)) && (l.rate === undefined || isNum(l.rate)) && optBool(l.atCost)))) return false;
  if (j.priceLock !== undefined && !(isObj(j.priceLock) && isObj(j.priceLock.prices) && Object.values(j.priceLock.prices).every(isNum))) return false;
  if (!optStr(j.createdAt, 40) || !optStr(j.updatedAt, 40)) return false;
  if (j.extras !== undefined && !(Array.isArray(j.extras) && j.extras.length <= 200 && j.extras.every((e) => isObj(e) && isStr(e.id, 100)
    && isStr(e.name, 300) && isNum(e.qty) && isStr(e.unit, 30) && isNum(e.price)))) return false;
  if (isObj(j.priceLock) && (!isStr(j.priceLock.at, 40) || !(j.priceLock.total === undefined || isNum(j.priceLock.total)))) return false;
  if (!optBool(j.diy)) return false;
  if (j.payments !== undefined && !(Array.isArray(j.payments) && j.payments.length <= 20 && j.payments.every((s) => isObj(s)
    && isStr(s.id, 100) && isStr(s.name, 300) && isNum(s.pct)))) return false;
  if (j.changeOrders !== undefined && !(Array.isArray(j.changeOrders) && j.changeOrders.length <= 200 && j.changeOrders.every((c) => isObj(c)
    && isStr(c.id, 100) && isNum(c.number) && isStr(c.title, 300) && isStr(c.description, 20000) && isNum(c.amount) && isStr(c.createdAt, 40)))) return false;
  if (j.bidRequest !== undefined && !isBidRequest(j.bidRequest)) return false;
  if (j.bidsIn !== undefined && !(Array.isArray(j.bidsIn) && j.bidsIn.length <= 200 && j.bidsIn.every(isReceivedBid))) return false;
  return j.items.every((i) => isObj(i) && isStr(i.id, 100) && isStr(i.calculator, 30) && isStr(i.title, 300) && Array.isArray(i.lines) && Array.isArray(i.stats)
    && i.stats.length <= 50 && i.stats.every((st) => isObj(st) && isStr(st.label, 200) && isStr(st.value, 200))
    && i.lines.every((l) => isObj(l) && isStr(l.priceKey, 100) && isStr(l.name, 300) && isNum(l.qty) && isStr(l.unit, 30)));
}

/** Only these keys come back from a backup, each checked for the right shape. Never plan or caches. */
export const RESTORABLE: Record<string, (v: unknown) => boolean> = {
  jobs: (v) => Array.isArray(v) && v.length <= 2000 && v.every(isJob),
  prices: (v) => isObj(v) && Object.values(v).every((x) => typeof x === "number" && Number.isFinite(x) && x >= 0),
  business: (v) => isObj(v) && ["name", "phone", "email", "license", "logo", "payInfo"].every((k) => v[k] === undefined || typeof v[k] === "string")
    && (!v.logo || (String(v.logo).length < 700_000 && /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(String(v.logo)))),
  "sample-adjust": (v) => typeof v === "number" && Number.isFinite(v) && v >= 0.1 && v <= 10,
  "pros-where": (v) => typeof v === "string" && v.length < 100,
  "bids-state": (v) => typeof v === "string" && v.length <= 2,
  // Crew timecards and pay (photos and videos stay on the device; they're too big for a backup file).
  "crew-workers": (v) => Array.isArray(v) && v.length <= 1000 && v.every(isWorker),
  "crew-entries": (v) => Array.isArray(v) && v.length <= 50000 && v.every(isEntry),
  "crew-payments": (v) => Array.isArray(v) && v.length <= 20000 && v.every(isPayment),
  "crew-settings": isCrewSettings,
};

/** What a backup file holds, checked but not yet written. */
export async function readBackup(file: File): Promise<{ data: Record<string, unknown>; jobs: number; skipped: number }> {
  if (file.size > MAX_BYTES) throw new Error("That file is too big to be a Hard Hat Estimator backup.");
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); } catch { throw new Error("That file isn't a Hard Hat Estimator backup."); }
  if (!isObj(parsed) || parsed.app !== "hard-hat-estimator" || !isObj(parsed.data)) throw new Error("That file isn't a Hard Hat Estimator backup.");
  const data: Record<string, unknown> = {};
  let skipped = 0;
  for (const [k, check] of Object.entries(RESTORABLE)) {
    let v = (parsed.data as Record<string, unknown>)[k];
    // One damaged job shouldn't lose the rest: keep the good ones and count the others.
    if (k === "jobs" && Array.isArray(v)) { const good = v.filter(isJob).slice(0, 2000); skipped = v.length - good.length; v = good; }
    if (v !== undefined && v !== null && check(v)) data[k] = v;
  }
  if (!Object.keys(data).length) throw new Error("That backup has nothing this app can restore.");
  return { data, jobs: Array.isArray(data.jobs) ? data.jobs.length : 0, skipped };
}

export function applyBackup(data: Record<string, unknown>): void {
  for (const [k, v] of Object.entries(data)) writeJSON(k, v);
}

/** Remove everything this app stores on this device. */
export function clearAllData(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(KEYS_PREFIX)) keys.push(k); }
  keys.forEach((k) => localStorage.removeItem(k));
  try { indexedDB.deleteDatabase("hh-media"); } catch { /* timecard photos and videos */ }
}
