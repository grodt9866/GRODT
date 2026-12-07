"use client";
/** Export / import everything this app stores, so jobs survive a lost phone or cleared browser. */
import { readJSON, writeJSON } from "./storage";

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

const MAX_BYTES = 5_000_000;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Only these keys come back from a backup, each checked for the right shape. Never plan or caches. */
export const RESTORABLE: Record<string, (v: unknown) => boolean> = {
  jobs: (v) => Array.isArray(v) && v.every((j) => isObj(j) && typeof j.id === "string" && typeof j.name === "string" && Array.isArray(j.items)),
  prices: (v) => isObj(v) && Object.values(v).every((x) => typeof x === "number" && Number.isFinite(x) && x >= 0),
  business: (v) => isObj(v) && ["name", "phone", "email", "license", "logo"].every((k) => v[k] === undefined || typeof v[k] === "string")
    && (!v.logo || /^data:image\/(png|jpe?g|webp);base64,/.test(String(v.logo))),
  "pros-where": (v) => typeof v === "string" && v.length < 100,
  "bids-state": (v) => typeof v === "string" && v.length <= 2,
};

/** What a backup file holds, checked but not yet written. */
export async function readBackup(file: File): Promise<{ data: Record<string, unknown>; jobs: number }> {
  if (file.size > MAX_BYTES) throw new Error("That file is too big to be a Hard Hat Estimator backup.");
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); } catch { throw new Error("That file isn't a Hard Hat Estimator backup."); }
  if (!isObj(parsed) || parsed.app !== "hard-hat-estimator" || !isObj(parsed.data)) throw new Error("That file isn't a Hard Hat Estimator backup.");
  const data: Record<string, unknown> = {};
  for (const [k, check] of Object.entries(RESTORABLE)) {
    const v = (parsed.data as Record<string, unknown>)[k];
    if (v !== undefined && v !== null && check(v)) data[k] = v;
  }
  if (!Object.keys(data).length) throw new Error("That backup has nothing this app can restore.");
  return { data, jobs: Array.isArray(data.jobs) ? data.jobs.length : 0 };
}

export function applyBackup(data: Record<string, unknown>): void {
  for (const [k, v] of Object.entries(data)) writeJSON(k, v);
}

/** Remove everything this app stores on this device. */
export function clearAllData(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(KEYS_PREFIX)) keys.push(k); }
  keys.forEach((k) => localStorage.removeItem(k));
}
