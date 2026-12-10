"use client";
/**
 * Crew storage for v1: the only place that knows workers, timecards and payments live in
 * localStorage. In v2 these repos become API calls (with accounts, each worker's phone syncs
 * straight to the contractor) and the screens don't change.
 */
import { newId } from "../jobs";
import { readJSON, useStored, writeJSON } from "../storage";
import { DEFAULT_CREW_SETTINGS, type CrewSettings, type MyProfile, type Payment, type TimeEntry, type Worker } from "./types";
import { deleteMedia } from "./media";

export const CREW_KEYS = { workers: "crew-workers", entries: "crew-entries", payments: "crew-payments", settings: "crew-settings", me: "crew-me" } as const;

const list = <T,>(key: string): T[] => { const v = readJSON<unknown>(key, []); return Array.isArray(v) ? (v as T[]) : []; };
const now = () => new Date().toISOString();

export const workersRepo = {
  list: () => list<Worker>(CREW_KEYS.workers),
  get: (id: string) => workersRepo.list().find((w) => w.id === id),
  save(w: Worker) {
    const all = workersRepo.list();
    const next = { ...w, updatedAt: now() };
    const i = all.findIndex((x) => x.id === w.id);
    if (i >= 0) all[i] = next; else all.push(next);
    writeJSON(CREW_KEYS.workers, all);
    return next;
  },
  create(fields: Partial<Worker> & Pick<Worker, "name">): Worker {
    const t = now();
    return workersRepo.save({ kind: "employee", rate: 0, ...fields, id: fields.id ?? newId(), createdAt: t, updatedAt: t });
  },
};

export const entriesRepo = {
  list: () => list<TimeEntry>(CREW_KEYS.entries),
  get: (id: string) => entriesRepo.list().find((e) => e.id === id),
  save(e: TimeEntry) {
    const all = entriesRepo.list();
    const next = { ...e, updatedAt: now() };
    const i = all.findIndex((x) => x.id === e.id);
    if (i >= 0) all[i] = next; else all.push(next);
    writeJSON(CREW_KEYS.entries, all);
    return next;
  },
  saveMany(changed: TimeEntry[]) {
    const byId = new Map(changed.map((e) => [e.id, e]));
    const all = entriesRepo.list().map((e) => byId.get(e.id) ?? e);
    for (const e of changed) if (!all.some((x) => x.id === e.id)) all.push(e);
    writeJSON(CREW_KEYS.entries, all);
  },
  remove(id: string) {
    const e = entriesRepo.get(id);
    if (!e || e.payId) return false;
    writeJSON(CREW_KEYS.entries, entriesRepo.list().filter((x) => x.id !== id));
    e.media.forEach((m) => void deleteMedia(m.id));
    return true;
  },
};

export const paymentsRepo = {
  list: () => list<Payment>(CREW_KEYS.payments),
  /** Record a payment and mark its entries paid, in one go. */
  record(p: Omit<Payment, "id" | "createdAt" | "updatedAt">): Payment {
    const t = now();
    const pay: Payment = { ...p, id: newId(), createdAt: t, updatedAt: t };
    writeJSON(CREW_KEYS.payments, [pay, ...paymentsRepo.list()]);
    const ids = new Set(p.entryIds);
    writeJSON(CREW_KEYS.entries, entriesRepo.list().map((e) => (ids.has(e.id) ? { ...e, payId: pay.id, updatedAt: t } : e)));
    return pay;
  },
  /** Undo a payment: its entries go back to approved and owed. */
  undo(id: string) {
    const t = now();
    writeJSON(CREW_KEYS.payments, paymentsRepo.list().filter((p) => p.id !== id));
    writeJSON(CREW_KEYS.entries, entriesRepo.list().map((e) => (e.payId === id ? { ...e, payId: undefined, updatedAt: t } : e)));
  },
};

export function useWorkers() {
  const [raw, , loaded] = useStored<Worker[]>(CREW_KEYS.workers, []);
  return { workers: Array.isArray(raw) ? raw : [], loaded };
}
export function useEntries() {
  const [raw, , loaded] = useStored<TimeEntry[]>(CREW_KEYS.entries, []);
  return { entries: Array.isArray(raw) ? raw : [], loaded };
}
export function usePayments() {
  const [raw, , loaded] = useStored<Payment[]>(CREW_KEYS.payments, []);
  return { payments: Array.isArray(raw) ? raw : [], loaded };
}
export function useCrewSettings(): [CrewSettings, (s: CrewSettings) => void] {
  const [raw, set] = useStored<CrewSettings>(CREW_KEYS.settings, DEFAULT_CREW_SETTINGS);
  return [{ ...DEFAULT_CREW_SETTINGS, ...raw }, set];
}
export function useMe() {
  return useStored<MyProfile | null>(CREW_KEYS.me, null);
}
export const readMe = () => readJSON<MyProfile | null>(CREW_KEYS.me, null);
