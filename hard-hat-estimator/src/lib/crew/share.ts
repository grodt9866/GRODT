"use client";
/** Packing a timecard on the worker's phone, and opening one on the contractor's. */
import { newId } from "../jobs";
import { downloadBlob } from "../pdf";
import { blobToDataUrl, dataUrlToBlob, getMedia, putMedia } from "./media";
import { entriesRepo, workersRepo } from "./store";
import { MAX_TIMECARD_BYTES, matchWorker, mergeEntries, parseTimecard, type TimecardFile } from "./transfer";
import type { MyProfile, TimeEntry } from "./types";

const safeName = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "worker";

/** Mark these days sent and share them (with their photos and videos) as one file. */
export async function sendTimecard(me: MyProfile, entries: TimeEntry[]): Promise<{ result: "shared" | "downloaded" | "cancelled"; leftOut: number }> {
  const now = new Date().toISOString();
  const sent = entries.map((e) => ({ ...e, status: e.status === "draft" || e.status === "returned" ? "submitted" as const : e.status, submittedAt: e.submittedAt ?? now }));
  const media: Record<string, string> = {};
  let bytes = 0, leftOut = 0;
  for (const e of sent) for (const m of e.media) {
    const b = await getMedia(m.id).catch(() => undefined);
    if (!b) { leftOut++; continue; }
    // Base64 grows files by a third; keep the whole card under the cap.
    if (bytes + b.size * 1.34 > MAX_TIMECARD_BYTES * 0.9) { leftOut++; continue; }
    media[m.id] = await blobToDataUrl(b);
    bytes += b.size * 1.34;
  }
  const file: TimecardFile = { app: "hard-hat-estimator", kind: "timecard", version: 1, sentAt: now, worker: { id: me.workerId, name: me.name, kind: me.kind }, entries: sent, media };
  const dates = sent.map((e) => e.date).sort();
  const name = `timecard-${safeName(me.name)}-${dates[0]}${dates.length > 1 && dates.at(-1) !== dates[0] ? `-to-${dates.at(-1)}` : ""}.json`;
  const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
  const f = new File([blob], name, { type: "application/json" });
  let result: "shared" | "downloaded" | "cancelled" = "downloaded";
  try {
    if (navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f], title: `Timecard: ${me.name}`, text: `${me.name}'s timecard. Open it in Hard Hat Estimator: Crew tab → Add timecard.` });
      result = "shared";
    } else downloadBlob(blob, name);
  } catch (e) {
    if ((e as Error).name === "AbortError") return { result: "cancelled", leftOut };
    downloadBlob(blob, name);
  }
  entriesRepo.saveMany(sent);
  return { result, leftOut };
}

/** Open a timecard file on the contractor's device. */
export async function importTimecard(file: File) {
  if (file.size > MAX_TIMECARD_BYTES) throw new Error("That file is too big to be a timecard.");
  const t = parseTimecard(await file.text());
  const match = matchWorker(workersRepo.list(), t.worker);
  let workerId: string, created = false;
  if ("id" in match) workerId = match.id;
  else { workerId = workersRepo.create({ id: t.worker.id || newId(), name: t.worker.name, kind: t.worker.kind }).id; created = true; }
  const kept = new Set<string>();
  for (const [id, data] of Object.entries(t.media)) {
    try { await putMedia(id, dataUrlToBlob(data)); kept.add(id); } catch { /* out of space: the day still comes in, without that file */ }
  }
  const name = workersRepo.get(workerId)?.name ?? t.worker.name;
  const r = mergeEntries(entriesRepo.list(), t.entries, workerId, name, kept);
  if (r.save.length) entriesRepo.saveMany(r.save);
  return { ...r, worker: name, created, mediaMissing: t.entries.flatMap((e) => e.media).filter((m) => !kept.has(m.id)).length };
}
