/**
 * The shared project database (IndexedDB, on this device). Every screen reads and
 * writes through `pm`, never IndexedDB directly, so v2 can put a server behind the
 * same calls. Each save bumps the record's version, keeps the old copy in history
 * and writes one activity line: that is the project's audit trail.
 */
import { describeChanges, NUMBERED, nextNumber, validate } from "./logic";
import type { Activity, PMRecord, RecordOf, RecordType, StoredFile } from "./types";
import { ORG } from "./types";

const DB = "hh-pm";
const VERSION = 1;

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      const recs = d.createObjectStore("records", { keyPath: "id" });
      recs.createIndex("project", "projectId");
      recs.createIndex("projectType", ["projectId", "type"]);
      const hist = d.createObjectStore("history", { keyPath: "key", autoIncrement: true });
      hist.createIndex("record", "id");
      d.createObjectStore("activity", { keyPath: "id" }).createIndex("project", "projectId");
      d.createObjectStore("files", { keyPath: "id" }).createIndex("project", "projectId");
    };
    req.onsuccess = () => { const d = req.result; d.onversionchange = () => { d.close(); dbp = null; }; resolve(d); };
    req.onerror = () => { dbp = null; reject(req.error); };
  });
  return dbp;
}

const done = <T>(req: IDBRequest<T>) => new Promise<T>((res, rej) => { req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error); });
const finished = (tx: IDBTransaction) => new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error ?? new Error("Save was cancelled")); });

export const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
const now = () => new Date().toISOString();

/* ---------- change notification (this tab and other tabs) ---------- */
type Listener = (projectId: string) => void;
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;
function notify(projectId: string) {
  listeners.forEach((l) => l(projectId));
  try { channel?.postMessage(projectId); } catch { /* closed */ }
}
export function subscribe(l: Listener): () => void {
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("hh-pm");
    channel.onmessage = (e) => listeners.forEach((x) => x(String(e.data)));
  }
  listeners.add(l);
  return () => listeners.delete(l);
}

export class ValidationError extends Error {
  constructor(public problems: string[]) { super(problems.join(" ")); }
}

/** A record as a screen hands it over: new ones have no id or version yet. */
export type Draft<T extends RecordType> = T extends RecordType
  ? Omit<RecordOf<T>, "id" | "createdAt" | "updatedAt" | "createdBy" | "version"> & Partial<Pick<RecordOf<T>, "id" | "createdAt" | "createdBy" | "version">>
  : never;

/** A record's display title for the activity history. */
export function titleOf(r: PMRecord): string {
  const n = r.number ? `${NUMBERED[r.type]} ${r.number}: ` : "";
  switch (r.type) {
    case "company": case "member": case "document": return r.name;
    case "drawing": return `${r.sheet} ${r.title}`.trim();
    case "rfi": return n + r.subject;
    case "submittal": case "task": case "punch": case "meeting": return n + r.title;
    case "dailylog": return `Daily log ${r.date}`;
    case "photo": return r.caption || r.name || "Photo";
  }
}

/** Where to fetch a file this device doesn't have (set by the cloud sync). */
let fileFallback: ((projectId: string, fileId: string) => Promise<{ name: string; blob: Blob } | null>) | null = null;
export function setFileFallback(f: typeof fileFallback) { fileFallback = f; }

export const pm = {
  async list<T extends RecordType>(projectId: string, type: T): Promise<RecordOf<T>[]> {
    const d = await db();
    const rows = await done(d.transaction("records").objectStore("records").index("projectType").getAll([type === "company" ? ORG : projectId, type]));
    return rows as RecordOf<T>[];
  },

  async all(projectId: string): Promise<PMRecord[]> {
    const d = await db();
    const tx = d.transaction("records");
    const [mine, org] = await Promise.all([done(tx.objectStore("records").index("project").getAll(projectId)), done(tx.objectStore("records").index("project").getAll(ORG))]);
    return [...mine, ...org] as PMRecord[];
  },

  async get<T extends RecordType = RecordType>(id: string): Promise<RecordOf<T> | undefined> {
    const d = await db();
    return (await done(d.transaction("records").objectStore("records").get(id))) as RecordOf<T> | undefined;
  },

  /**
   * Create or update a record. Checks it (throws ValidationError), numbers new
   * numbered records, keeps the previous version in history, logs the change.
   * Refuses to overwrite a newer version saved meanwhile (e.g. in another tab).
   */
  async save<T extends RecordType>(draft: Draft<T>, by: string, opts: { action?: Activity["action"]; note?: string } = {}): Promise<RecordOf<T>> {
    const d = await db();
    const projectId = draft.type === "company" ? ORG : draft.projectId;
    const siblings = await pm.list(projectId, draft.type);
    const before = draft.id ? siblings.find((s) => s.id === draft.id) : undefined;
    if (before && draft.version !== undefined && before.version !== draft.version) {
      throw new ValidationError([`Someone saved a newer version of this ${draft.type} (version ${before.version}). Reopen it to see their changes.`]);
    }
    const t = now();
    const rec = {
      ...draft, projectId, id: draft.id || newId(), createdAt: before?.createdAt ?? draft.createdAt ?? t, createdBy: before?.createdBy ?? draft.createdBy ?? by,
      updatedAt: t, version: (before?.version ?? 0) + 1,
      ...(NUMBERED[draft.type] && !before && !draft.number ? { number: nextNumber(siblings) } : {}),
    } as unknown as RecordOf<T>;
    const problems = validate(rec, siblings as PMRecord[]);
    if (problems.length) throw new ValidationError(problems);

    const tx = d.transaction(["records", "history", "activity"], "readwrite");
    tx.objectStore("records").put(rec);
    if (before) tx.objectStore("history").put({ ...before, savedAt: t, replacedBy: by });
    const changes = opts.note ? [opts.note, ...describeChanges(before, rec)] : describeChanges(before, rec);
    if (!before || changes.length || opts.action) {
      tx.objectStore("activity").put({
        id: newId(), projectId: draft.projectId, at: t, by,
        action: opts.action ?? (before ? "updated" : "created"), ref: { type: rec.type, id: rec.id }, title: titleOf(rec), changes,
      } satisfies Activity);
    }
    await finished(tx);
    notify(projectId);
    return rec;
  },

  async remove(id: string, by: string, activityProject?: string): Promise<void> {
    const d = await db();
    const before = await pm.get(id);
    if (!before) return;
    const t = now();
    const tx = d.transaction(["records", "history", "activity"], "readwrite");
    tx.objectStore("records").delete(id);
    tx.objectStore("history").put({ ...before, savedAt: t, replacedBy: by, deleted: true });
    tx.objectStore("activity").put({ id: newId(), projectId: activityProject ?? before.projectId, at: t, by, action: "deleted", ref: { type: before.type, id }, title: titleOf(before), changes: [] } satisfies Activity);
    await finished(tx);
    notify(before.projectId);
  },

  /** Earlier versions of a record, newest first. */
  async history(id: string): Promise<(PMRecord & { savedAt: string; replacedBy: string; deleted?: boolean })[]> {
    const d = await db();
    const rows = await done(d.transaction("history").objectStore("history").index("record").getAll(id));
    return (rows as (PMRecord & { savedAt: string; replacedBy: string })[]).sort((a, b) => b.version - a.version);
  },

  async activity(projectId: string, limit = 200): Promise<Activity[]> {
    const d = await db();
    const rows = (await done(d.transaction("activity").objectStore("activity").index("project").getAll(projectId))) as Activity[];
    return rows.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
  },

  /* ---------- files ---------- */
  async putFile(projectId: string, file: Blob & { name?: string }, name = file.name || "file"): Promise<StoredFile> {
    const d = await db();
    const f: StoredFile = { id: newId(), projectId, name, mime: file.type || "application/octet-stream", size: file.size, blob: file, createdAt: now() };
    const tx = d.transaction("files", "readwrite");
    tx.objectStore("files").put(f);
    await finished(tx);
    return f;
  },
  async getFile(id: string, projectId?: string): Promise<StoredFile | undefined> {
    const d = await db();
    const f = (await done(d.transaction("files").objectStore("files").get(id))) as StoredFile | undefined;
    if (f || !projectId || !fileFallback) return f;
    // Not on this device: a shared project's file can come from the cloud.
    const got = await fileFallback(projectId, id).catch(() => null);
    if (!got) return undefined;
    const stored: StoredFile = { id, projectId, name: got.name, mime: got.blob.type || "application/octet-stream", size: got.blob.size, blob: got.blob, createdAt: now() };
    const tx = d.transaction("files", "readwrite");
    tx.objectStore("files").put(stored);
    await finished(tx);
    return stored;
  },
  async hasFile(id: string): Promise<boolean> {
    const d = await db();
    return (await done(d.transaction("files").objectStore("files").count(id))) > 0;
  },

  /* ---------- for sync: write cloud copies as-is (no version bump, no activity line) ---------- */
  async putRaw(projectId: string, records: PMRecord[], deleteIds: string[] = [], activity: Activity[] = []): Promise<void> {
    if (!records.length && !deleteIds.length && !activity.length) return;
    const d = await db();
    const tx = d.transaction(["records", "history", "activity"], "readwrite");
    const recs = tx.objectStore("records");
    for (const r of records) {
      // Keep the local copy being replaced, so nothing is lost if two people edited it.
      recs.get(r.id).onsuccess = (e) => {
        const before = (e.target as IDBRequest<PMRecord | undefined>).result;
        if (before && JSON.stringify(before) !== JSON.stringify(r)) tx.objectStore("history").put({ ...before, savedAt: now(), replacedBy: "cloud" });
        recs.put(r);
      };
    }
    for (const id of deleteIds) recs.delete(id);
    for (const a of activity) tx.objectStore("activity").put({ ...a, projectId });
    await finished(tx);
    notify(projectId);
  },

  /** Delete everything stored for a project (when its job is deleted). */
  async removeProject(projectId: string): Promise<void> {
    const d = await db();
    const recs = (await done(d.transaction("records").objectStore("records").index("project").getAll(projectId))) as PMRecord[];
    const tx = d.transaction(["records", "history", "activity", "files"], "readwrite");
    const dropAll = (store: string, index: string, key: string) => {
      const os = tx.objectStore(store);
      os.index(index).getAllKeys(key).onsuccess = (e) => ((e.target as IDBRequest<IDBValidKey[]>).result).forEach((k) => os.delete(k));
    };
    for (const r of recs) { tx.objectStore("records").delete(r.id); dropAll("history", "record", r.id); }
    dropAll("activity", "project", projectId);
    dropAll("files", "project", projectId);
    await finished(tx);
    notify(projectId);
  },

  /* ---------- export / import (a project file you can keep or move to another device) ---------- */
  async exportProject(projectId: string, job: unknown): Promise<Blob> {
    const d = await db();
    const records = await pm.all(projectId);
    const activity = await pm.activity(projectId, 100000);
    const files = (await done(d.transaction("files").objectStore("files").index("project").getAll(projectId))) as StoredFile[];
    const enc = await Promise.all(files.map(async (f) => ({ ...f, blob: undefined, data: await blobToBase64(f.blob) })));
    return new Blob([JSON.stringify({ app: "hard-hat-estimator", kind: "project", version: 1, exportedAt: now(), job, records, activity, files: enc })], { type: "application/json" });
  },

  /** Restore an exported project under `projectId`. Records with the same id are replaced. */
  async importProject(data: { records: PMRecord[]; activity?: Activity[]; files?: (Omit<StoredFile, "blob"> & { data: string })[] }, projectId: string, by: string): Promise<number> {
    const d = await db();
    const fromId = data.records.find((r) => r.projectId !== ORG)?.projectId;
    const tx = d.transaction(["records", "activity", "files"], "readwrite");
    for (const r of data.records) tx.objectStore("records").put(r.projectId === ORG ? r : { ...r, projectId });
    for (const a of data.activity ?? []) tx.objectStore("activity").put(a.projectId === fromId ? { ...a, projectId } : a);
    for (const f of data.files ?? []) {
      const { data: b64, ...meta } = f;
      tx.objectStore("files").put({ ...meta, projectId, blob: base64ToBlob(b64, f.mime) });
    }
    tx.objectStore("activity").put({ id: newId(), projectId, at: now(), by, action: "imported", ref: { type: "document", id: projectId }, title: "Project file imported", changes: [`${data.records.length} records, ${data.files?.length ?? 0} files`] } satisfies Activity);
    await finished(tx);
    notify(projectId);
    return data.records.length;
  },
};

async function blobToBase64(b: Blob): Promise<string> {
  const bytes = new Uint8Array(await b.arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function base64ToBlob(b64: string, mime: string): Blob {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
