"use client";
/**
 * Two-way sync between this device's project database and the cloud.
 *
 * The device stays the working copy (it works offline); the cloud is the shared
 * copy everyone on the project syncs with. Each sync:
 *   1. pulls what changed since the last sync (newer cloud versions win),
 *   2. uploads new files, then pushes records this device changed or deleted,
 *   3. re-reads anything the cloud refused (a newer save by someone else, or a
 *      change this person's role may not make): the cloud copy wins, and the
 *      local one is kept in the record's history,
 *   4. sends new activity lines.
 */
import { readJSON, writeJSON } from "../storage";
import { refsOf } from "../pm/logic";
import { pm } from "../pm/store";
import { ORG, type Activity, type PMRecord, type Role } from "../pm/types";
import type { CloudApi, CloudRow } from "./api";

export interface CloudState {
  cursor: number;
  /** Last version of each record known to match the cloud: id → [version, type]. */
  synced: Record<string, [number, string]>;
  /** Activity line ids the cloud has. */
  logged: string[];
  /** File ids the cloud has. */
  uploaded: string[];
  role: Role;
  memberId: string;
  companyId: string;
  lastSync?: string;
  /** The job (estimate) version last matched with the cloud. */
  jobAt?: string;
  problems?: string[];
}

const mem = new Map<string, unknown>();
const KEY = (p: string) => `cloud:${p}`;
export function cloudState(projectId: string): CloudState | null {
  return typeof window === "undefined" ? (mem.get(projectId) as CloudState) ?? null : readJSON<CloudState | null>(KEY(projectId), null);
}
export function setCloudState(projectId: string, s: CloudState | null) {
  if (typeof window === "undefined") { if (s) mem.set(projectId, s); else mem.delete(projectId); return; }
  if (s) writeJSON(KEY(projectId), s); else window.localStorage.removeItem("hh:" + KEY(projectId));
}
export const newCloudState = (role: Role, memberId: string, companyId = ""): CloudState => ({ cursor: 0, synced: {}, logged: [], uploaded: [], role, memberId, companyId });

/** File ids a record points at. */
export function fileIdsOf(r: PMRecord): string[] {
  switch (r.type) {
    case "drawing": return r.revisions.map((x) => x.fileId);
    case "document": case "submittal": return r.versions.map((x) => x.fileId);
    case "photo": return r.fileId ? [r.fileId] : [];
    default: return [];
  }
}

const toRow = (r: PMRecord): CloudRow => {
  const { projectId: _p, ...data } = r;
  void _p;
  return { id: r.id, type: r.type, version: r.version, data: data as unknown as Record<string, unknown> };
};
const fromRow = (projectId: string, row: CloudRow): PMRecord =>
  ({ ...row.data, id: row.id, type: row.type, version: row.version, projectId: row.type === "company" ? ORG : projectId }) as unknown as PMRecord;

const REASONS: Record<string, string> = {
  stale: "someone saved a newer version first; theirs is kept",
  forbidden: "your role on this project can't make that change; the shared copy is kept",
  invalid: "the cloud couldn't read it",
};

export interface SyncResult { pulled: number; pushed: number; problems: string[] }

const running = new Map<string, Promise<SyncResult>>();

export function syncProject(projectId: string, api: CloudApi, opts: { job?: boolean } = {}): Promise<SyncResult> {
  // One sync per project at a time; callers asking meanwhile share the result.
  const cur = running.get(projectId);
  if (cur) return cur;
  const p = doSync(projectId, api, opts).finally(() => running.delete(projectId));
  running.set(projectId, p);
  return p;
}

async function doSync(projectId: string, api: CloudApi, opts: { job?: boolean }): Promise<SyncResult> {
  const state = cloudState(projectId);
  if (!state) throw new Error("This project isn't shared.");
  const problems: string[] = [];
  let pulled = 0;

  const applyPull = async (since: number, only?: Set<string>) => {
    const res = await api.pull(projectId, since);
    const local = new Map((await pm.all(projectId)).map((r) => [r.id, r]));
    const put: PMRecord[] = [], del: string[] = [];
    for (const row of res.records) {
      if (only && !only.has(row.id)) continue;
      const mine = local.get(row.id);
      if (row.deleted) { if (mine) del.push(row.id); delete state.synced[row.id]; continue; }
      // Deleted on this device and not changed in the cloud since: the delete is about to be sent.
      if (!mine && !only && state.synced[row.id] && row.version <= state.synced[row.id][0]) continue;
      const dirty = mine && state.synced[row.id]?.[0] !== mine.version;
      // Newer in the cloud, or a refused local change: take the cloud copy.
      if (!mine || row.version > mine.version || only || (!dirty && row.version !== mine.version)) {
        if (mine && dirty && !only) problems.push(`${describe(mine)} was changed by someone else at the same time: their version is kept, yours is in its history.`);
        put.push(fromRow(projectId, row));
        state.synced[row.id] = [row.version, row.type];
      } else if (row.version === mine.version && !dirty) state.synced[row.id] = [row.version, row.type];
    }
    const known = new Set(state.logged);
    const acts = only ? [] : res.activity.filter((a) => !known.has(a.id)).map((a) => ({ ...a, projectId }) as unknown as Activity);
    await pm.putRaw(projectId, put, del, acts);
    acts.forEach((a) => state.logged.push(a.id));
    pulled += put.length + del.length;
    if (!only) { state.cursor = res.cursor; state.role = res.role as Role; state.memberId = res.memberId; state.companyId = res.companyId; }
  };

  // 1. Pull.
  await applyPull(state.cursor);

  // 2. Push: changed records (and the companies they use), deletions, their files.
  const all = await pm.all(projectId);
  const projectRecs = all.filter((r) => r.projectId === projectId);
  const usedCompanies = new Set(projectRecs.flatMap((r) => refsOf(r)).filter((x) => x.type === "company").map((x) => x.id));
  const mine = all.filter((r) => r.projectId === projectId || (r.type === "company" && (usedCompanies.has(r.id) || state.synced[r.id])));
  const changed = mine.filter((r) => state.synced[r.id]?.[0] !== r.version);
  const present = new Set(mine.map((r) => r.id));
  const deleted: CloudRow[] = Object.entries(state.synced).filter(([id]) => !present.has(id))
    .map(([id, [v, type]]) => ({ id, type, version: v + 1, deleted: true, data: {} }));

  const uploaded = new Set(state.uploaded);
  for (const r of changed) {
    for (const fid of fileIdsOf(r)) {
      if (uploaded.has(fid)) continue;
      const f = await pm.getFile(fid);
      if (!f) continue; // came from the cloud and isn't cached here: the cloud already has it
      await api.upload(projectId, fid, f.blob);
      uploaded.add(fid);
    }
  }
  state.uploaded = [...uploaded];

  const rows = [...changed.map(toRow), ...deleted];
  const refused = new Set<string>();
  let pushed = 0;
  for (let i = 0; i < rows.length; i += 200) {
    const res = await api.push(projectId, rows.slice(i, i + 200));
    for (const a of res.accepted) {
      const row = rows.find((x) => x.id === a.id)!;
      if (row.deleted) delete state.synced[a.id]; else state.synced[a.id] = [a.version, row.type];
      pushed++;
    }
    for (const r of res.refused) {
      refused.add(r.id);
      const rec = mine.find((x) => x.id === r.id);
      problems.push(`${rec ? describe(rec) : "A deleted item"}: ${REASONS[r.reason] ?? r.reason}.`);
      // Refused delete: forget it so the shared copy comes back.
      if (!rec) delete state.synced[r.id];
    }
  }

  // 3. The cloud's copy wins for refused changes (re-read them in full).
  if (refused.size) {
    const missing = new Set([...refused].filter((id) => !mine.some((r) => r.id === id)));
    await applyPull(0, refused);
    // A refused new record the cloud doesn't have: keep it on this device only, and don't resend it unless it's edited again.
    for (const id of refused) {
      const rec = mine.find((r) => r.id === id);
      if (rec && !state.synced[id] && !missing.has(id)) state.synced[id] = [rec.version, rec.type];
    }
  }

  // 4. Activity.
  const logged = new Set(state.logged);
  const lines = (await pm.activity(projectId, 100000)).filter((a) => !logged.has(a.id) && a.action !== "imported");
  for (let i = 0; i < lines.length; i += 500) {
    const chunk = lines.slice(i, i + 500);
    await api.log(projectId, chunk.map(({ projectId: _p, ...a }) => { void _p; return a; }));
    chunk.forEach((a) => logged.add(a.id));
  }
  state.logged = [...logged];

  if (opts.job !== false) await syncJob(projectId, api, state).catch((e) => problems.push(`Estimate: ${e instanceof Error ? e.message : e}`));

  state.lastSync = new Date().toISOString();
  state.problems = problems;
  setCloudState(projectId, state);
  return { pulled, pushed, problems };
}

function describe(r: PMRecord): string {
  const t = r as { subject?: string; title?: string; name?: string; sheet?: string; date?: string };
  return `${r.type === "rfi" ? "RFI" : r.type} "${t.subject ?? t.title ?? t.name ?? t.sheet ?? t.date ?? r.id}"`;
}

/** The job (estimate, quote, change orders): money roles share it; everyone gets its name and address. */
async function syncJob(projectId: string, api: CloudApi, state: CloudState) {
  const jobs = readJSON<Record<string, unknown>[]>("jobs", []);
  const i = jobs.findIndex((j) => j.id === projectId);
  const local = i >= 0 ? jobs[i] : null;
  const remote = await api.getJob(projectId);
  const money = state.role === "owner" || state.role === "admin" || state.role === "pm";
  const now = new Date().toISOString();
  if (money && remote && "items" in remote) {
    const rAt = String(remote.updatedAt ?? ""), lAt = String(local?.updatedAt ?? "");
    if (!local || (rAt > lAt && rAt !== state.jobAt)) {
      jobs[i >= 0 ? i : jobs.length] = remote; writeJSON("jobs", jobs); state.jobAt = rAt; return;
    }
  }
  if (money && local && local.updatedAt !== state.jobAt) { await api.setJob(projectId, local); state.jobAt = String(local.updatedAt); return; }
  if (!money && remote) {
    // Name and address only; the estimate stays with the people who price the job.
    const base = local ?? { id: projectId, scope: "", status: "won", createdAt: now, items: [], bid: { taxPct: 0, laborHours: 0, laborRate: 0, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 0, markupPct: 0, depositPct: 0 }, shared: true };
    const next = { ...base, name: remote.name ?? base.name, client: remote.client ?? "", address: remote.address ?? "", updatedAt: local?.updatedAt ?? now };
    if (JSON.stringify(next) !== JSON.stringify(local)) { if (i >= 0) jobs[i] = next; else jobs.push(next); writeJSON("jobs", jobs); }
  }
}
