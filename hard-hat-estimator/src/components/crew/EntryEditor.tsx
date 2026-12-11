"use client";
import { useRef, useState } from "react";
import { addMediaFiles, deleteMedia } from "@/lib/crew/media";
import { entryHours, fmtHours, isYmd } from "@/lib/crew/pay";
import type { MediaRef, TimeEntry } from "@/lib/crew/types";
import { Button, Modal, NumberField, Segmented, SelectField, TextField } from "@/components/ui";
import { Trash } from "@/components/icons";
import { Camera, MediaStrip } from "./parts";

const OTHER = "__other";

/** Add or edit one day's time and daily log (hours, what was worked on, what got done, photos, videos). */
export default function EntryEditor({ entry, jobs, isSub, title, onSave, onDelete, onClose }: {
  entry: TimeEntry;
  jobs: { id: string; name: string }[];
  isSub: boolean;
  title: string;
  onSave: (e: TimeEntry) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const [e, setE] = useState<TimeEntry>(entry);
  const [mode, setMode] = useState<"clock" | "hours">(entry.hours && !entry.start ? "hours" : "clock");
  const [jobPick, setJobPick] = useState(entry.jobId && jobs.some((j) => j.id === entry.jobId) ? entry.jobId : entry.jobName ? OTHER : jobs[0]?.id ?? OTHER);
  const [num, setNum] = useState<Record<string, string>>({ breakMin: entry.breakMin ? String(entry.breakMin) : "", hours: entry.hours ? String(entry.hours) : "", amount: entry.amount ? String(entry.amount) : "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  // Files added in this sheet, deleted again if it's closed without saving.
  const added = useRef<string[]>([]);
  const removed = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (p: Partial<TimeEntry>) => setE((x) => ({ ...x, ...p }));

  const built = (): TimeEntry => {
    const job = jobs.find((j) => j.id === jobPick);
    const n = (k: string) => { const v = parseFloat(num[k]); return Number.isFinite(v) && v > 0 ? v : undefined; };
    return {
      ...e,
      jobId: job?.id, jobName: job ? job.name : e.jobName?.trim() || undefined,
      start: mode === "clock" ? e.start : undefined, end: mode === "clock" ? e.end : undefined,
      breakMin: mode === "clock" ? n("breakMin") : undefined, hours: mode === "hours" ? Math.min(24, n("hours") ?? 0) || undefined : undefined,
      amount: isSub ? n("amount") : undefined,
      workDone: e.workDone.trim().slice(0, 10000), accomplished: e.accomplished.trim().slice(0, 10000), notes: e.notes?.trim().slice(0, 10000) || undefined,
    };
  };
  const preview = built();
  const hours = entryHours(preview);

  const close = () => { added.current.forEach((id) => void deleteMedia(id)); onClose(); };
  const save = () => {
    if (!isYmd(preview.date)) { setMsg("Pick the day."); return; }
    if (hours <= 0 && !preview.amount) { setMsg(mode === "clock" ? "Enter a start and end time." : "Enter the hours worked."); return; }
    removed.current.forEach((id) => void deleteMedia(id));
    onSave(preview);
  };

  const timeCls = "h-14 w-full rounded-xl border border-line bg-ink px-3 text-lg font-semibold text-fg outline-none focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]";
  return (
    <Modal open onClose={close} title={title}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mute">Day</span>
            <input type="date" value={e.date} onChange={(x) => set({ date: x.target.value })} className={timeCls} /></label>
          <SelectField label="Job" value={jobPick} onChange={setJobPick} options={[...jobs.map((j) => ({ value: j.id, label: j.name })), { value: OTHER, label: jobs.length ? "Other / not listed" : "Type the job" }]} />
        </div>
        {jobPick === OTHER && <TextField label="Job name or address" value={e.jobName ?? ""} onChange={(v) => set({ jobName: v.slice(0, 300) })} />}

        <Segmented label="Time" value={mode} onChange={setMode} options={[{ value: "clock", label: "Start & end" }, { value: "hours", label: "Total hours" }]} />
        {mode === "clock" ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mute">Start</span>
              <input type="time" value={e.start ?? ""} onChange={(x) => set({ start: x.target.value })} className={timeCls} /></label>
            <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mute">End</span>
              <input type="time" value={e.end ?? ""} onChange={(x) => set({ end: x.target.value })} className={timeCls} /></label>
            <div className="col-span-2"><NumberField label="Unpaid break" unit="min" value={num.breakMin} onChange={(v) => setNum((d) => ({ ...d, breakMin: v }))} /></div>
          </div>
        ) : (
          <NumberField label="Hours worked" unit="hrs" step={0.5} stepper value={num.hours} onChange={(v) => setNum((d) => ({ ...d, hours: v }))} />
        )}
        {isSub && <NumberField label="Flat amount billed (optional)" prefix="$" value={num.amount} onChange={(v) => setNum((d) => ({ ...d, amount: v }))}
          hint="For work priced by the job instead of by the hour. Added to any hours." />}
        <p className="tnum -mt-2 text-sm font-semibold">{hours > 0 ? `${fmtHours(hours)} this day` : " "}</p>

        <TextField label="What did you work on?" multiline value={e.workDone} onChange={(v) => set({ workDone: v })} placeholder="Hung drywall in the kitchen and hallway, taped the inside corners" />
        <TextField label="What got done?" multiline value={e.accomplished} onChange={(v) => set({ accomplished: v })} placeholder="Kitchen ready for mud. Hallway 1/2 hung." />
        <TextField label="Problems or notes (optional)" value={e.notes ?? ""} onChange={(v) => set({ notes: v })} placeholder="Need 6 more sheets of 1/2 in." />

        <div>
          <span className="mb-1.5 block text-[13px] font-medium text-mute">Photos and videos</span>
          <MediaStrip media={e.media} onRemove={(id) => {
            if (added.current.includes(id)) { added.current = added.current.filter((x) => x !== id); void deleteMedia(id); }
            else removed.current.push(id);
            set({ media: e.media.filter((m) => m.id !== id) });
          }} />
          <input ref={fileRef} type="file" accept="image/*,video/*" multiple className="hidden" onChange={async (x) => {
            // Copy first: clearing the input empties its live FileList.
            const files = Array.from(x.target.files ?? []);
            x.target.value = "";
            if (!files.length) return;
            setBusy(true); setMsg("");
            try {
              const { refs, skipped } = await addMediaFiles(files);
              added.current.push(...refs.map((r) => r.id));
              setE((cur) => ({ ...cur, media: [...cur.media, ...refs].slice(0, 60) as MediaRef[] }));
              if (skipped.length) setMsg(skipped.join(". ") + ".");
            } finally { setBusy(false); }
          }} />
          <Button size="md" variant="secondary" className="mt-2 w-full" disabled={busy} onClick={() => fileRef.current?.click()}>
            <Camera className="h-5 w-5" />{busy ? "Saving…" : "Add photos or videos"}
          </Button>
          <p className="mt-1.5 text-xs text-subtle">Photos are shrunk to save space. Videos up to 100 MB each (about a minute or two).</p>
        </div>

        {msg && <p role="alert" className="text-sm font-semibold text-bad">{msg}</p>}
        <div className="flex gap-3">
          {onDelete && <Button variant="danger" size="md" onClick={() => { if (confirm("Delete this day? Its photos and videos are deleted too.")) { added.current.forEach((id) => void deleteMedia(id)); onDelete(); } }}><Trash className="h-5 w-5" />Delete</Button>}
          <Button className="flex-1" disabled={busy} onClick={save}>Save</Button>
        </div>
      </div>
    </Modal>
  );
}
