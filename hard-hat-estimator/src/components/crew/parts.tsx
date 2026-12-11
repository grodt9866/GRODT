"use client";
/** Small pieces shared by the timesheet and the Crew tab. */
import { useState, type ReactNode } from "react";
import { useMediaUrl } from "@/lib/crew/media";
import type { EntryStatus, MediaRef, TimeEntry } from "@/lib/crew/types";
import { entryHours, fmtHours, formatDay } from "@/lib/crew/pay";
import { Modal, Pill } from "@/components/ui";
import { Close } from "@/components/icons";

export { Camera, Clock, Play, Wallet } from "./icons";
import { Play } from "./icons";

const STATUS: Record<EntryStatus, { label: string; tone: "neutral" | "hat" | "good" }> = {
  draft: { label: "Not sent", tone: "neutral" }, submitted: { label: "Waiting", tone: "hat" }, approved: { label: "Approved", tone: "good" }, returned: { label: "Needs fix", tone: "neutral" },
};
export function StatusPill({ e }: { e: TimeEntry }) {
  if (e.payId) return <Pill tone="good">Paid</Pill>;
  const st = STATUS[e.status];
  return e.status === "returned" ? <span className="inline-flex items-center rounded-full bg-bad/10 px-2 py-0.5 text-xs font-semibold text-bad">{st.label}</span> : <Pill tone={st.tone}>{st.label}</Pill>;
}

export const timeRange = (e: TimeEntry) => (e.start && e.end ? `${fmtClock(e.start)}–${fmtClock(e.end)}${e.breakMin ? ` · ${e.breakMin} min break` : ""}` : "");
export function fmtClock(t: string) {
  const [h, m] = t.split(":").map(Number);
  if (!Number.isFinite(h)) return t;
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}${h < 12 ? "a" : "p"}`;
}

function Thumb({ m, onOpen, onRemove }: { m: MediaRef; onOpen: () => void; onRemove?: () => void }) {
  const url = useMediaUrl(m.id);
  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
      <button type="button" onClick={onOpen} aria-label={`Open ${m.kind} ${m.name}`} className="h-full w-full">
        {url === null ? <span className="p-1 text-[11px] text-subtle">Not on this device</span>
          // eslint-disable-next-line @next/next/no-img-element
          : m.kind === "photo" ? url && <img src={url} alt="" className="h-full w-full object-cover" />
          : url && <video src={url + "#t=0.1"} preload="metadata" muted playsInline className="h-full w-full object-cover" />}
        {m.kind === "video" && <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white"><Play className="h-4 w-4" /></span></span>}
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${m.name}`} className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">
          <Close className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

function Viewer({ m, onClose }: { m: MediaRef; onClose: () => void }) {
  const url = useMediaUrl(m.id);
  return (
    <Modal open onClose={onClose} title={m.kind === "photo" ? "Photo" : "Video"}>
      {url === null && <p className="text-sm text-mute">This file isn&apos;t on this device.</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && (m.kind === "photo" ? <img src={url} alt={m.name} className="w-full rounded-xl" /> : <video src={url} controls playsInline autoPlay className="w-full rounded-xl" />)}
    </Modal>
  );
}

export function MediaStrip({ media, onRemove }: { media: MediaRef[]; onRemove?: (id: string) => void }) {
  const [open, setOpen] = useState<MediaRef | null>(null);
  if (!media.length) return null;
  return (
    <>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {media.map((m) => <Thumb key={m.id} m={m} onOpen={() => setOpen(m)} onRemove={onRemove ? () => onRemove(m.id) : undefined} />)}
      </div>
      {open && <Viewer m={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** The daily log for one entry, read-only. */
export function EntryLog({ e, jobName, right }: { e: TimeEntry; jobName?: string; right?: ReactNode }) {
  const photos = e.media.filter((m) => m.kind === "photo").length, videos = e.media.length - photos;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{formatDay(e.date)}</span>
            <StatusPill e={e} />
          </div>
          <div className="text-sm text-mute">{[jobName || e.jobName || "No job", timeRange(e)].filter(Boolean).join(" · ")}</div>
        </div>
        <div className="text-right">
          <div className="tnum font-semibold">{fmtHours(entryHours(e))}</div>
          {right}
        </div>
      </div>
      {e.workDone && <p className="whitespace-pre-wrap text-sm"><span className="font-semibold">Worked on: </span>{e.workDone}</p>}
      {e.accomplished && <p className="whitespace-pre-wrap text-sm"><span className="font-semibold">Got done: </span>{e.accomplished}</p>}
      {e.notes && <p className="whitespace-pre-wrap text-sm text-mute"><span className="font-semibold">Notes: </span>{e.notes}</p>}
      {e.status === "returned" && e.reviewNote && <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">Needs fix: {e.reviewNote}</p>}
      {(photos > 0 || videos > 0) && <MediaStrip media={e.media} />}
    </div>
  );
}
