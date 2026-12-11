"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { newId, useJobs } from "@/lib/jobs";
import { addDays, entryHours, fmtHours, formatDay, todayYmd, weekStart } from "@/lib/crew/pay";
import { entriesRepo, readMe, useCrewSettings, useEntries, useMe, useWorkers, workersRepo } from "@/lib/crew/store";
import { readInvite } from "@/lib/crew/transfer";
import { sendTimecard } from "@/lib/crew/share";
import type { MyProfile, TimeEntry, WorkerKind } from "@/lib/crew/types";
import { BottomBar, Button, Card, Page, Segmented, TabBar, TextField, TopBar, useToast } from "@/components/ui";
import { ChevronLeft, ChevronRight, Plus, Share } from "@/components/icons";
import EntryEditor from "@/components/crew/EntryEditor";
import { EntryLog } from "@/components/crew/parts";

export default function TimesheetPage() {
  return <Suspense fallback={<TopBar title="Timesheet" back={null} />}><Timesheet /></Suspense>;
}

function Timesheet() {
  const router = useRouter();
  const asWorker = useSearchParams().get("w");
  const { workers, loaded: wLoaded } = useWorkers();
  const [me, setMe, meLoaded] = useMe();

  // An invite link from the contractor: remember who this phone belongs to and their jobs.
  useEffect(() => {
    const inv = readInvite(window.location.hash);
    if (!inv) return;
    history.replaceState(null, "", window.location.pathname + window.location.search);
    // The contractor opened their own invite: log for that worker on this device instead.
    if (workersRepo.get(inv.workerId)) { router.replace(`/timesheet?w=${inv.workerId}`); return; }
    const cur = readMe();
    if (cur && cur.workerId !== inv.workerId && !confirm(`This phone is set up for ${cur.name}. Switch it to ${inv.name}?`)) return;
    setMe(inv);
  }, [router, setMe]);

  if (!wLoaded || !meLoaded) return <TopBar title="Timesheet" back={null} />;
  if (asWorker) {
    const w = workers.find((x) => x.id === asWorker);
    if (!w) return <><TopBar title="Timesheet" back="/crew" /><Page bottom="none"><p className="text-mute">That person isn&apos;t on this device. <Link className="text-hat-ink" href="/crew">Back to Crew</Link></p></Page></>;
    return <Sheet who={{ workerId: w.id, name: w.name, kind: w.kind, jobs: [] }} shared />;
  }
  if (!me) return <Setup onDone={setMe} />;
  return <Sheet who={me} shared={false} onReset={() => { if (confirm("Set this phone up for someone else? Days already logged stay on the phone.")) setMe(null); }} />;
}

function Setup({ onDone }: { onDone: (m: MyProfile) => void }) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [kind, setKind] = useState<WorkerKind>("employee");
  return (
    <>
      <TopBar title="My timesheet" back={null} />
      <Page>
        <Card>
          <p className="font-semibold">Log your hours and what you got done each day</p>
          <p className="mt-1 text-sm text-mute">Your days stay on this phone until you tap Send, which shares them with your boss as a file. Best: ask your boss for your invite link from the Crew tab, so your jobs are already listed.</p>
          <form className="mt-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onDone({ workerId: newId(), name: name.trim(), kind, company: company.trim() || undefined, jobs: [] }); }}>
            <TextField label="Your name" value={name} onChange={setName} />
            <TextField label="Who you work for (optional)" value={company} onChange={setCompany} />
            <Segmented label="I'm a" value={kind} onChange={setKind} options={[{ value: "employee", label: "Employee" }, { value: "sub", label: "Subcontractor" }]} />
            <Button type="submit" disabled={!name.trim()}>Start my timesheet</Button>
          </form>
        </Card>
        <p className="px-1 text-sm text-mute">Are you the contractor? Use the <Link href="/crew" className="font-semibold text-hat-ink underline underline-offset-2">Crew tab</Link> to add your crew, approve timecards and work out pay.</p>
      </Page>
      <TabBar />
    </>
  );
}

function Sheet({ who, shared, onReset }: { who: MyProfile; shared: boolean; onReset?: () => void }) {
  const router = useRouter();
  const { entries } = useEntries();
  const { jobs: allJobs } = useJobs();
  const [settings] = useCrewSettings();
  const [toast, showToast] = useToast();
  const [ws, setWs] = useState(() => weekStart(todayYmd(), settings.weekStartsOn));
  const [editing, setEditing] = useState<TimeEntry | null>(null);
  const [sending, setSending] = useState(false);

  // On the contractor's device the jobs come from My Jobs; on a worker's phone, from the invite.
  const jobs = useMemo(() => (shared ? allJobs.filter((j) => j.status !== "lost").map((j) => ({ id: j.id, name: j.name })) : who.jobs), [shared, allJobs, who.jobs]);
  const mine = entries.filter((e) => e.workerId === who.workerId);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const inWeek = mine.filter((e) => e.date >= ws && e.date <= days[6]);
  const weekHours = inWeek.reduce((t, e) => t + entryHours(e), 0);
  const unsent = mine.filter((e) => e.status === "draft" || e.status === "returned");
  const locked = (e: TimeEntry) => e.status === "approved" || Boolean(e.payId);

  const blank = (date: string): TimeEntry => {
    const last = [...mine].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    const t = new Date().toISOString();
    // Start from yesterday's job and hours: most days look like the one before.
    return { id: newId(), workerId: who.workerId, workerName: who.name, date, jobId: last?.jobId, jobName: last?.jobName, start: last?.start ?? "07:00", end: last?.end ?? "15:30",
      breakMin: last?.start ? last.breakMin : 30, workDone: "", accomplished: "", media: [], status: shared ? "submitted" : "draft", createdAt: t, updatedAt: t, ...(shared ? { submittedAt: t } : {}) };
  };

  const send = async (list: TimeEntry[]) => {
    if (!list.length) return;
    setSending(true);
    try {
      const { result, leftOut } = await sendTimecard(who, list);
      if (result === "cancelled") return;
      showToast(`${result === "shared" ? "Sent" : "Timecard file saved; send it to your boss"}${leftOut ? `. ${leftOut} photo/video left out (too big): send those separately` : ""}`);
    } catch { showToast("Couldn't make the timecard. Try fewer videos."); } finally { setSending(false); }
  };

  return (
    <>
      <TopBar title={shared ? `Timesheet: ${who.name}` : "My timesheet"} back={shared ? "/crew" : null} />
      <Page bottom="bar">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-semibold">{who.name}</div>
              <div className="truncate text-sm text-mute">{shared ? "Logged on this device, goes straight to your timecards" : who.company ? `Timesheet for ${who.company}` : "Your days stay on this phone until you send them"}</div>
            </div>
            {onReset && <button type="button" onClick={onReset} className="shrink-0 text-sm font-semibold text-subtle underline-offset-2 hover:underline">Not you?</button>}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Button size="md" variant="secondary" onClick={() => setWs(addDays(ws, -7))} className="w-11 !px-0" ><ChevronLeft className="h-5 w-5" /><span className="sr-only">Previous week</span></Button>
            <div className="flex-1 text-center">
              <div className="font-semibold">{formatDay(ws, { month: "short", day: "numeric" })} – {formatDay(days[6], { month: "short", day: "numeric" })}</div>
              <div className="tnum text-sm text-mute">{fmtHours(weekHours)} this week</div>
            </div>
            <Button size="md" variant="secondary" onClick={() => setWs(addDays(ws, 7))} className="w-11 !px-0"><ChevronRight className="h-5 w-5" /><span className="sr-only">Next week</span></Button>
          </div>
        </Card>

        {days.map((d) => {
          const list = inWeek.filter((e) => e.date === d).sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));
          const isToday = d === todayYmd();
          return (
            <section key={d} aria-label={formatDay(d, { weekday: "long", month: "long", day: "numeric" })}
              className={`rounded-2xl border bg-surface p-4 ${isToday ? "border-hat" : "border-line"}`}>
              {list.length === 0 && <div className="mb-2 flex items-center justify-between text-sm"><span className="font-semibold">{formatDay(d)}{isToday ? " · Today" : ""}</span><span className="text-subtle">No time</span></div>}
              <div className="flex flex-col divide-y divide-line">
                {list.map((e) => (
                  <div key={e.id} className="py-2 first:pt-0">
                    <EntryLog e={e} jobName={jobs.find((j) => j.id === e.jobId)?.name} />
                    {!locked(e) && <button type="button" className="mt-1 text-sm font-semibold text-hat-ink" onClick={() => setEditing(e)}>Edit</button>}
                  </div>
                ))}
              </div>
              <Button size="md" variant={isToday && !list.length ? "primary" : "secondary"} className="mt-2 w-full" onClick={() => setEditing(blank(d))}>
                <Plus className="h-5 w-5" />{list.length ? "Add more time" : "Log this day"}
              </Button>
            </section>
          );
        })}

        {!shared && inWeek.some((e) => e.status === "submitted") && (
          <button type="button" className="px-1 text-left text-sm font-semibold text-hat-ink underline-offset-2 hover:underline" disabled={sending}
            onClick={() => send(inWeek.filter((e) => e.status === "submitted"))}>Send this week&apos;s days again</button>
        )}
      </Page>
      <TabBar />
      {shared ? (
        <BottomBar label="This week" value={fmtHours(weekHours)} sub={`${who.name}`}>
          <Button onClick={() => router.push("/crew")}>Done</Button>
        </BottomBar>
      ) : (
        <BottomBar label={unsent.length ? "Not sent yet" : "All sent"} value={unsent.length ? fmtHours(unsent.reduce((t, e) => t + entryHours(e), 0)) : "✓"}
          sub={unsent.length ? `${unsent.length} ${unsent.length === 1 ? "entry" : "entries"} · ${unsent.reduce((t, e) => t + e.media.length, 0)} photos/videos` : "Your boss has everything you logged"}>
          <Button disabled={!unsent.length || sending} onClick={() => send(unsent)}><Share className="h-5 w-5" />{sending ? "Packing…" : "Send to boss"}</Button>
        </BottomBar>
      )}
      {toast}
      {editing && (
        <EntryEditor key={editing.id} entry={editing} jobs={jobs} isSub={who.kind === "sub"} title={formatDay(editing.date, { weekday: "long", month: "short", day: "numeric" })}
          onClose={() => setEditing(null)}
          onDelete={entriesRepo.get(editing.id) ? () => { entriesRepo.remove(editing.id); setEditing(null); } : undefined}
          onSave={(e) => {
            // Editing a day you already sent makes it unsent again, so the fix gets sent.
            const status = shared ? "submitted" : e.status === "submitted" || e.status === "returned" ? "draft" : e.status;
            entriesRepo.save({ ...e, status, reviewNote: shared ? undefined : e.reviewNote });
            if (e.date < ws || e.date > days[6]) setWs(weekStart(e.date, settings.weekStartsOn));
            setEditing(null);
          }} />
      )}
    </>
  );
}
