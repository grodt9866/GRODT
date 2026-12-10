"use client";
/**
 * Plan room storage. Sheet details and takeoffs live in localStorage with the rest of the
 * app (so they ride along in backups); the plan files themselves are too big for that and
 * live in this browser's IndexedDB. Nothing is uploaded anywhere.
 */
import { readJSON, useStored, writeJSON } from "./storage";
import { newId } from "./jobs";
import { currentWithNumber, disciplineFor, nextRevision, stemOf, type Sheet } from "./sheets";

const KEY = "plans";
const DB = "hh-plans";
const STORE = "files";

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("This browser can't store plan files.")); return; }
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Couldn't open plan storage."));
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise<T>((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    t.oncomplete = () => { resolve(req.result); d.close(); };
    t.onerror = t.onabort = () => { reject(t.error ?? new Error("Plan storage failed.")); d.close(); };
  });
}

/** Blobs: "file:<id>" the original upload, "thumb:<sheetId>" a small preview, "page:<sheetId>" the rendered sheet. */
export const planFiles = {
  put: (key: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, key)).then(() => undefined),
  get: (key: string) => tx<Blob | undefined>("readonly", (s) => s.get(key) as IDBRequest<Blob | undefined>).catch(() => undefined),
  remove: (key: string) => tx("readwrite", (s) => s.delete(key)).then(() => undefined).catch(() => undefined),
};

export const sheetsRepo = {
  list: (): Sheet[] => { const v = readJSON<unknown>(KEY, []); return Array.isArray(v) ? (v as Sheet[]) : []; },
  get: (id: string) => sheetsRepo.list().find((s) => s.id === id),
  saveAll: (all: Sheet[]) => writeJSON(KEY, all),
  update(id: string, patch: Partial<Sheet> | ((s: Sheet) => Partial<Sheet>)) {
    const all = sheetsRepo.list();
    const i = all.findIndex((s) => s.id === id);
    if (i < 0) return;
    all[i] = { ...all[i], ...(typeof patch === "function" ? patch(all[i]) : patch) };
    writeJSON(KEY, all);
  },
  /**
   * Add a sheet. If the job already has a current sheet with the same number, the new one
   * becomes the next revision and the old one moves to history (its takeoff stays with it).
   */
  add(input: Omit<Sheet, "id" | "uploadedAt" | "measures" | "revision" | "discipline"> & { discipline?: string; revision?: string },
    /** Sheets added in the same upload: two pages of one set with the same number aren't revisions of each other. */
    notRevisionOf: Set<string> = new Set()): { sheet: Sheet; replaced?: Sheet } {
    const all = sheetsRepo.list();
    const number = input.number.trim() || stemOf(input.fileName);
    const found = currentWithNumber(all, input.jobId, number);
    const old = found && !notRevisionOf.has(found.id) ? found : undefined;
    const sheet: Sheet = {
      ...input, id: newId(), number, measures: [], uploadedAt: new Date().toISOString(),
      discipline: input.discipline ?? (input.kind === "image" && number === stemOf(input.fileName) ? "Photos & sketches" : disciplineFor(number)),
      revision: input.revision ?? (old ? nextRevision(old.revision) : "0"),
      // A new revision at the same size keeps the scale that was set on the old one.
      scale: input.scale ?? (old?.scale && Math.abs(old.width - input.width) < 1 && Math.abs(old.height - input.height) < 1 ? old.scale : undefined),
      title: input.title || old?.title || "",
    };
    const next = all.map((s) => (old && s.id === old.id ? { ...s, supersededBy: sheet.id } : s));
    next.push(sheet);
    writeJSON(KEY, next);
    return { sheet, replaced: old };
  },
  /** Delete a sheet (and its older revisions' link to it). Removes the file once no sheet uses it. */
  async remove(id: string) {
    const all = sheetsRepo.list();
    const gone = all.find((s) => s.id === id);
    if (!gone) return;
    // The revision this one replaced becomes current again.
    const rest = all.filter((s) => s.id !== id).map((s) => (s.supersededBy === id ? { ...s, supersededBy: gone.supersededBy } : s));
    writeJSON(KEY, rest);
    await planFiles.remove(`thumb:${id}`);
    await planFiles.remove(`page:${id}`);
    if (!rest.some((s) => s.fileId === gone.fileId)) await planFiles.remove(`file:${gone.fileId}`);
  },
};

export function useSheets() {
  const [raw, , loaded] = useStored<Sheet[]>(KEY, []);
  return { sheets: Array.isArray(raw) ? raw : [], loaded };
}

/** How much this device lets the app store, for the plan room footer. */
export async function storageUse(): Promise<{ used: number; quota: number } | null> {
  const est = await navigator.storage?.estimate?.().catch(() => undefined);
  return est?.usage !== undefined && est.quota ? { used: est.usage, quota: est.quota } : null;
}

export const mb = (bytes: number) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${Math.max(0.1, bytes / 1e6).toFixed(1)} MB`);
