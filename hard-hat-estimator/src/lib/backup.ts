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

export async function importBackup(file: File): Promise<number> {
  const parsed = JSON.parse(await file.text());
  if (parsed?.app !== "hard-hat-estimator" || typeof parsed.data !== "object") throw new Error("Not a Hard Hat Estimator backup");
  const entries = Object.entries(parsed.data as Record<string, unknown>);
  for (const [k, v] of entries) writeJSON(k, v);
  return entries.length;
}
