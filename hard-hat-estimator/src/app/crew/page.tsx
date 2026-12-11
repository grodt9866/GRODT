"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useJobs } from "@/lib/jobs";
import { useBusiness } from "@/lib/business";
import { downloadBlob } from "@/lib/pdf";
import { addDays, cents, costEntries, entryHours, fmtHours, formatDay, inRange, payLines, periodFor, todayYmd, type PayLine } from "@/lib/crew/pay";
import { entriesRepo, paymentsRepo, useCrewSettings, useEntries, usePayments, useWorkers, workersRepo } from "@/lib/crew/store";
import { importTimecard } from "@/lib/crew/share";
import { inviteHash } from "@/lib/crew/transfer";
import { entriesCsv, payrollCsv, quickPayLink } from "@/lib/crew/payout";
import { PAY_METHODS, type CrewSettings, type OvertimeRule, type PayMethod, type TimeEntry, type Worker, type WorkerKind } from "@/lib/crew/types";
import { Button, Card, Label, Modal, NumberField, Page, Pill, Segmented, SelectField, TabBar, TextField, TopBar, money, useToast } from "@/components/ui";
import { Check, ChevronLeft, ChevronRight, Download, Info, Plus, Share, Users } from "@/components/icons";
import EntryEditor from "@/components/crew/EntryEditor";
import { Clock, EntryLog, Wallet } from "@/components/crew/parts";

const TABS = [["cards", "Timecards"], ["pay", "Pay"], ["people", "Crew"]] as const;
type Tab = (typeof TABS)[number][0];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function CrewPage() {
  const { workers, loaded } = useWorkers();
  const { entries } = useEntries();
  const { payments } = usePayments();
  const { jobs } = useJobs();
  const [settings, setSettings] = useCrewSettings();
  const [toast, showToast] = useToast();
  const [tab, setTab] = useState<Tab>("cards");
  const [period, setPeriod] = useState(() => periodFor(todayYmd(), settings));
  // Settings load after the first render; line the period up with them.
  useEffect(() => { setPeriod(periodFor(todayYmd(), settings)); }, [settings.payPeriod, settings.weekStartsOn, settings.periodAnchor]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (TABS.some(([id]) => id === h)) setTab(h as Tab);
  }, []);
  const pick = (t: Tab) => { setTab(t); history.replaceState(null, "", `#${t}`); window.scrollTo({ top: 0 }); };
  const fileRef = useRef<HTMLInputElement>(null);

  const jobName = (e: TimeEntry) => jobs.find((j) => j.id === e.jobId)?.name ?? e.jobName ?? "No job";
  const step = (dir: 1 | -1) => setPeriod((p) => periodFor(addDays(dir === 1 ? p.end : p.start, dir), settings));
  const periodNav = (
    <div className="flex items-center gap-2">
      <Button size="md" variant="secondary" className="w-11 !px-0" onClick={() => step(-1)}><ChevronLeft className="h-5 w-5" /><span className="sr-only">Previous pay period</span></Button>
      <div className="flex-1 text-center">
        <div className="font-semibold">{formatDay(period.start, { month: "short", day: "numeric" })} – {formatDay(period.end, { month: "short", day: "numeric" })}</div>
        <div className="text-xs text-subtle">{inRange(todayYmd(), period) ? "This pay period" : settings.payPeriod === "weekly" ? "Pay week" : "Pay period (2 weeks)"}</div>
      </div>
      <Button size="md" variant="secondary" className="w-11 !px-0" onClick={() => step(1)}><ChevronRight className="h-5 w-5" /><span className="sr-only">Next pay period</span></Button>
    </div>
  );

  const onImport = async (f: File) => {
    try {
      const r = await importTimecard(f);
      const parts = [r.added && `${r.added} new`, r.updated && `${r.updated} updated`, r.same && `${r.same} already here`, r.locked && `${r.locked} already approved (kept as is)`].filter(Boolean);
      showToast(`${r.worker}'s timecard: ${parts.join(", ") || "nothing new"}${r.created ? ". Added to your crew: set their pay rate" : ""}${r.mediaMissing ? `. ${r.mediaMissing} photo/video didn't come with it` : ""}`);
      const first = r.save[0];
      if (first && !inRange(first.date, period)) setPeriod(periodFor(first.date, settings));
      pick("cards");
    } catch (e) { showToast((e as Error).message); }
  };

  return (
    <>
      <TopBar title="Crew" back={null} action={
        <Button size="md" variant="secondary" className="mr-1" onClick={() => fileRef.current?.click()}><Plus className="h-5 w-5" />Timecard</Button>
      } />
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void onImport(f); }} />
      <Page>
        <div role="tablist" aria-label="Crew sections" className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 -mx-4 grid grid-cols-3 gap-1 border-b border-line bg-ink/95 px-4 py-2 backdrop-blur-md">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => pick(id)}
              className={`h-11 rounded-xl text-sm font-semibold transition-colors ${tab === id ? "bg-hat text-black" : "text-mute active:bg-surface-2"}`}>{label}</button>
          ))}
        </div>
        {loaded && workers.length === 0 && tab !== "people" && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hat/10 text-hat-ink"><Users className="h-6 w-6" /></div>
            <p className="mt-4 font-semibold">Add your crew and subs</p>
            <p className="mt-1 text-sm text-mute">Each person logs their hours, what they worked on and photos of the day. You approve their timecards here, see what everyone is owed, and mark them paid. Labor cost lands on each job.</p>
            <Button className="mt-5" onClick={() => pick("people")}><Plus className="h-5 w-5" />Add someone</Button>
          </div>
        )}
        {tab === "cards" && workers.length > 0 && <Timecards {...{ workers, entries, settings, period, periodNav, jobName, jobs: jobs.filter((j) => j.status !== "lost").map((j) => ({ id: j.id, name: j.name })), showToast }} />}
        {tab === "pay" && workers.length > 0 && <Pay {...{ workers, entries, payments, settings, period, periodNav, jobName, showToast, goCards: () => pick("cards") }} />}
        {tab === "people" && <People {...{ workers, entries, settings, setSettings, showToast }} />}
      </Page>
      <TabBar />
      {toast}
    </>
  );
}

/* ---------- Timecards ---------- */

function Timecards({ workers, entries, settings, period, periodNav, jobName, jobs, showToast }: {
  workers: Worker[]; entries: TimeEntry[]; settings: CrewSettings; period: { start: string; end: string }; periodNav: React.ReactNode;
  jobName: (e: TimeEntry) => string; jobs: { id: string; name: string }[]; showToast: (m: string) => void;
}) {
  const [only, setOnly] = useState<"waiting" | "all">("all");
  const [editing, setEditing] = useState<TimeEntry | null>(null);
  const [returning, setReturning] = useState<TimeEntry | null>(null);
  const [note, setNote] = useState("");
  const [logFor, setLogFor] = useState(false);
  const inPeriod = entries.filter((e) => inRange(e.date, period));
  const waiting = inPeriod.filter((e) => e.status === "submitted" && !e.payId);
  const costed = useMemo(() => costEntries(entries, workers, settings), [entries, workers, settings]);
  const shown = only === "waiting" ? waiting : inPeriod.filter((e) => e.status !== "draft");
  const people = [...new Set(shown.map((e) => e.workerId))].map((id) => ({ id, w: workers.find((x) => x.id === id), list: shown.filter((e) => e.workerId === id).sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? "").localeCompare(b.start ?? "")) }))
    .sort((a, b) => (a.w?.name ?? "").localeCompare(b.w?.name ?? ""));

  const approve = (list: TimeEntry[]) => {
    const t = new Date().toISOString();
    const noRate = new Set<string>();
    entriesRepo.saveMany(list.map((e) => {
      const w = workers.find((x) => x.id === e.workerId);
      if (!w?.rate && !e.amount) noRate.add(w?.name ?? e.workerName);
      return { ...e, status: "approved", approvedAt: t, rate: w?.rate ?? 0, reviewNote: undefined, updatedAt: t };
    }));
    showToast(`Approved ${list.length} ${list.length === 1 ? "day" : "days"}${noRate.size ? `. No pay rate set for ${[...noRate].join(", ")}: set it on the Crew tab` : ""}`);
  };

  return (
    <>
      <Card>{periodNav}</Card>
      <div className="grid grid-cols-2 gap-3">
        <Button size="md" variant="secondary" onClick={() => setLogFor(true)}><Clock className="h-5 w-5" />Log time</Button>
        <Button size="md" disabled={!waiting.length} onClick={() => approve(waiting)}><Check className="h-5 w-5" />Approve all{waiting.length ? ` (${waiting.length})` : ""}</Button>
      </div>
      <Segmented label="Show" value={only} onChange={setOnly} options={[{ value: "all", label: "All timecards" }, { value: "waiting", label: `Waiting (${waiting.length})` }]} />
      {people.length === 0 && <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute">
        {only === "waiting" ? "Nothing waiting for approval this period." : "No timecards this period yet. When someone sends you their timecard file, open it with the Timecard button at the top. Or log time for them here."}</p>}
      {people.map(({ id, w, list }) => {
        const hours = list.reduce((t, e) => t + entryHours(e), 0);
        const pend = list.filter((e) => e.status === "submitted" && !e.payId);
        return (
          <Card key={id} flush>
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{w?.name ?? list[0].workerName}</div>
                <div className="text-xs text-subtle">{w?.kind === "sub" ? "Sub" : "Employee"}{w?.role ? ` · ${w.role}` : ""}{w?.rate ? ` · ${money(w.rate)}/hr` : " · no pay rate set"}</div>
              </div>
              <div className="tnum text-right font-semibold">{fmtHours(hours)}</div>
            </div>
            <ul className="divide-y divide-line">
              {list.map((e) => {
                const c = costed.get(e.id);
                const ot = c ? (c.split.ot + c.split.dt) / 60 : 0;
                return (
                  <li key={e.id} className="px-4 py-3">
                    <EntryLog e={e} jobName={jobName(e)} right={<>
                      {ot > 0 && <div className="text-xs font-semibold text-hat-ink">{fmtHours(ot)} OT</div>}
                      {c && e.status !== "returned" && <div className="tnum text-xs text-subtle">{money(c.gross)}</div>}
                      {e.amount ? <div className="tnum text-xs text-subtle">incl. {money(e.amount)} flat</div> : null}
                    </>} />
                    {!e.payId && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {e.status !== "approved" && <Button size="md" onClick={() => approve([e])}><Check className="h-5 w-5" />Approve</Button>}
                        {e.status !== "returned" && <Button size="md" variant="secondary" onClick={() => { setReturning(e); setNote(""); }}>Needs fix</Button>}
                        <Button size="md" variant="ghost" onClick={() => setEditing(e)}>Edit</Button>
                        {e.status === "approved" && <Button size="md" variant="ghost" onClick={() => entriesRepo.save({ ...e, status: "submitted", approvedAt: undefined, rate: undefined })}>Undo approval</Button>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {pend.length > 1 && <div className="border-t border-line p-3"><Button size="md" variant="secondary" className="w-full" onClick={() => approve(pend)}>Approve {pend.length} days for {w?.name ?? "them"}</Button></div>}
          </Card>
        );
      })}

      <Modal open={logFor} onClose={() => setLogFor(false)} title="Log time for…">
        <p className="mb-3 text-sm text-mute">For a foreman logging the crew, or a worker using your phone or a job-site tablet. Their days go straight into timecards.</p>
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {workers.filter((w) => !w.inactive).map((w) => (
            <li key={w.id}><Link href={`/timesheet?w=${w.id}`} className="flex items-center justify-between px-4 py-3.5 font-semibold active:bg-surface-2">{w.name}<ChevronRight className="h-4 w-4 text-subtle" /></Link></li>
          ))}
        </ul>
      </Modal>

      <Modal open={!!returning} onClose={() => setReturning(null)} title="What needs fixing?">
        <div className="flex flex-col gap-3">
          <TextField label="Note" value={note} onChange={(v) => setNote(v.slice(0, 2000))} placeholder="Wrong job: this was the Elm St bathroom" />
          <p className="text-xs text-subtle">The day won&apos;t be paid until it&apos;s fixed. Tell them what to change (the note isn&apos;t sent to their phone yet), or fix it yourself with Edit.</p>
          <Button onClick={() => { if (returning) entriesRepo.save({ ...returning, status: "returned", reviewNote: note.trim() || "Needs a fix", approvedAt: undefined, rate: undefined }); setReturning(null); }}>Mark needs fix</Button>
        </div>
      </Modal>

      {editing && (
        <EntryEditor key={editing.id} entry={editing} jobs={jobs} isSub={workers.find((w) => w.id === editing.workerId)?.kind === "sub"} title={`${editing.workerName}: ${formatDay(editing.date)}`}
          onClose={() => setEditing(null)} onDelete={() => { entriesRepo.remove(editing.id); setEditing(null); }}
          onSave={(e) => { entriesRepo.save(e); setEditing(null); }} />
      )}
    </>
  );
}

/* ---------- Pay ---------- */

function Pay({ workers, entries, payments, settings, period, periodNav, jobName, showToast, goCards }: {
  workers: Worker[]; entries: TimeEntry[]; payments: import("@/lib/crew/types").Payment[]; settings: CrewSettings; period: { start: string; end: string };
  periodNav: React.ReactNode; jobName: (e: TimeEntry) => string; showToast: (m: string) => void; goCards: () => void;
}) {
  const lines = useMemo(() => payLines(entries, workers, settings, period), [entries, workers, settings, period]);
  const costed = useMemo(() => costEntries(entries, workers, settings), [entries, workers, settings]);
  const [paying, setPaying] = useState<PayLine | null>(null);
  const tot = (k: "gross" | "laborCost" | "owed" | "paid") => cents(lines.reduce((t, l) => t + l[k], 0));
  const waiting = lines.reduce((t, l) => t + l.waiting + l.returned, 0);
  const periodPays = payments.filter((p) => p.periodStart === period.start);

  // Labor cost by job this period (approved time).
  const byJob = new Map<string, { name: string; hours: number; cost: number }>();
  for (const c of costed.values()) {
    if (!inRange(c.entry.date, period) || !(c.entry.status === "approved" || c.entry.payId)) continue;
    const k = c.entry.jobId ?? `name:${c.entry.jobName ?? ""}`;
    const j = byJob.get(k) ?? { name: jobName(c.entry), hours: 0, cost: 0 };
    j.hours += c.minutes / 60; j.cost += c.cost;
    byJob.set(k, j);
  }

  return (
    <>
      <Card>{periodNav}</Card>
      <Card>
        <div className="grid grid-cols-2 gap-3">
          <div><div className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">Owed now</div><div className="display tnum text-[28px] leading-tight text-hat-ink">{money(tot("owed"))}</div></div>
          <div><div className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">Paid</div><div className="display tnum text-[28px] leading-tight">{money(tot("paid"))}</div></div>
        </div>
        <div className="mt-3 flex justify-between border-t border-line pt-3 text-sm"><span className="text-mute">Gross pay, approved time</span><span className="tnum font-semibold">{money(tot("gross"))}</span></div>
        <div className="flex justify-between text-sm"><span className="text-mute">Labor cost (with {settings.burdenPct}% employer cost)</span><span className="tnum font-semibold">{money(tot("laborCost"))}</span></div>
        {waiting > 0 && <button type="button" onClick={goCards} className="mt-3 flex w-full items-center gap-2 rounded-xl bg-hat/10 px-3 py-2.5 text-left text-sm font-semibold text-hat-ink"><Info className="h-4 w-4 shrink-0" />{waiting} {waiting === 1 ? "day isn't" : "days aren't"} approved yet, so {waiting === 1 ? "it's" : "they're"} not in these totals. Review timecards</button>}
      </Card>

      {lines.length === 0 && <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute">No approved time this period.</p>}
      {lines.length > 0 && (
        <Card flush>
          <ul className="divide-y divide-line">
            {lines.map((l) => {
              const w = workers.find((x) => x.id === l.workerId);
              return (
                <li key={l.workerId} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2"><span className="truncate font-semibold">{l.name}</span>{l.owed === 0 && l.paid > 0 && <Pill tone="good">Paid</Pill>}</div>
                      <div className="tnum text-xs text-subtle">
                        {l.kind === "sub" ? `Sub · ${fmtHours(l.regHours)}` : `${fmtHours(l.regHours)} reg${l.otHours ? ` + ${fmtHours(l.otHours)} OT` : ""}${l.dtHours ? ` + ${fmtHours(l.dtHours)} double` : ""}`}
                        {w?.rate ? ` · ${money(w.rate)}/hr` : ""}
                      </div>
                      <div className="tnum text-xs text-subtle">Gross {money(l.gross)} · Labor cost {money(l.laborCost)}</div>
                      {!w?.rate && <div className="text-xs font-semibold text-bad">No pay rate set</div>}
                      {(l.waiting > 0 || l.returned > 0) && <div className="text-xs font-semibold text-hat-ink">{[l.waiting && `${l.waiting} waiting`, l.returned && `${l.returned} needs fix`].filter(Boolean).join(" · ")}</div>}
                    </div>
                    <div className="text-right">
                      {l.owed > 0 ? <Button size="md" onClick={() => setPaying(l)}><Wallet className="h-5 w-5" />Pay {money(l.owed)}</Button>
                        : l.paid > 0 ? <span className="tnum text-sm font-semibold text-good">{money(l.paid)}</span> : <span className="text-sm text-subtle">$0</span>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {byJob.size > 0 && (
        <Card>
          <Label>Labor by job</Label>
          {[...byJob.values()].sort((a, b) => b.cost - a.cost).map((j) => (
            <div key={j.name} className="flex justify-between py-1.5 text-sm"><span className="truncate text-mute">{j.name}</span><span className="tnum shrink-0 font-semibold">{fmtHours(j.hours)} · {money(cents(j.cost))}</span></div>
          ))}
          <p className="mt-2 text-xs text-subtle">Also shown on each job&apos;s Price tab, against what you bid for labor.</p>
        </Card>
      )}

      {periodPays.length > 0 && (
        <Card>
          <Label>Payments this period</Label>
          {periodPays.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 py-1.5 text-sm">
              <span className="min-w-0 truncate"><span className="font-semibold">{p.workerName}</span> · {PAY_METHODS.find((m) => m.value === p.method)?.label}{p.reference ? ` #${p.reference}` : ""} · {formatDay(p.paidOn)}</span>
              <span className="flex shrink-0 items-center gap-2"><span className="tnum font-semibold">{money(p.gross)}</span>
                <button type="button" className="text-xs font-semibold text-subtle underline" onClick={() => { if (confirm(`Undo the ${money(p.gross)} payment to ${p.workerName}? Their days go back to owed. This doesn't cancel money already sent.`)) paymentsRepo.undo(p.id); }}>Undo</button></span>
            </div>
          ))}
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button size="md" variant="secondary" disabled={!lines.length} onClick={() => downloadBlob(new Blob([payrollCsv(lines, payments, period, settings.burdenPct)], { type: "text/csv" }), `payroll-${period.start}.csv`)}><Download className="h-5 w-5" />Payroll CSV</Button>
        <Button size="md" variant="secondary" onClick={() => downloadBlob(new Blob([entriesCsv(entries.filter((e) => inRange(e.date, period) && e.status !== "draft"), jobName)], { type: "text/csv" }), `timecards-${period.start}.csv`)}><Download className="h-5 w-5" />Daily logs CSV</Button>
      </div>
      <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle"><Info className="mt-px h-4 w-4 shrink-0" />
        <span>Pay shown is gross, before taxes. For employees, taxes have to be withheld and reported: run their pay through your payroll service or accountant (the Payroll CSV has what they need), then mark it paid here. Subs are paid what they bill; keep their W-9 on file.</span></p>

      {paying && <PayModal line={paying} worker={workers.find((w) => w.id === paying.workerId)} period={period} onClose={() => setPaying(null)} onPaid={(msg) => { setPaying(null); showToast(msg); }} />}
    </>
  );
}

function PayModal({ line, worker, period, onClose, onPaid }: { line: PayLine; worker?: Worker; period: { start: string; end: string }; onClose: () => void; onPaid: (msg: string) => void }) {
  const [method, setMethod] = useState<PayMethod>(worker?.payMethod ?? (line.kind === "employee" ? "payroll" : "check"));
  const [reference, setReference] = useState("");
  const [paidOn, setPaidOn] = useState(todayYmd());
  const note = `${worker?.name ?? line.name}: work ${formatDay(period.start, { month: "short", day: "numeric" })}–${formatDay(period.end, { month: "short", day: "numeric" })}`;
  const link = worker ? quickPayLink(method, worker, line.owed, note) : null;
  const handle = method === "zelle" ? worker?.zelle : method === "venmo" ? worker?.venmo : method === "cashapp" ? worker?.cashApp : undefined;
  const pay = () => {
    paymentsRepo.record({
      workerId: line.workerId, workerName: line.name, periodStart: period.start, periodEnd: period.end, entryIds: line.owedEntryIds,
      regHours: line.regHours, otHours: line.otHours, dtHours: line.dtHours, gross: line.owed,
      laborCost: line.gross > 0 ? cents(line.laborCost * (line.owed / line.gross)) : 0,
      method, reference: reference.trim() || undefined, paidOn,
    });
    if (worker && worker.payMethod !== method) workersRepo.save({ ...worker, payMethod: method });
    onPaid(`${line.name} marked paid: ${money(line.owed)}`);
  };
  return (
    <Modal open onClose={onClose} title={`Pay ${line.name}`}>
      <div className="flex flex-col gap-4">
        <div className="rounded-xl bg-surface-2 p-3">
          <div className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">Gross pay owed</div>
          <div className="display tnum text-[32px] leading-tight text-hat-ink">{money(line.owed)}</div>
          <div className="tnum text-xs text-subtle">{line.kind === "sub" ? fmtHours(line.regHours) : `${fmtHours(line.regHours)} regular${line.otHours ? ` + ${fmtHours(line.otHours)} overtime` : ""}${line.dtHours ? ` + ${fmtHours(line.dtHours)} double time` : ""}`} · {line.owedEntryIds.length} approved {line.owedEntryIds.length === 1 ? "day" : "days"}</div>
        </div>
        {line.kind === "employee" && <p className="flex gap-2 text-xs leading-relaxed text-subtle"><Info className="mt-px h-4 w-4 shrink-0" />Before taxes. Withhold and report payroll taxes through your payroll service or accountant; take-home pay will be less.</p>}
        <SelectField label="Paid by" value={method} onChange={setMethod} options={PAY_METHODS} />
        {link && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 px-5 font-semibold active:bg-line">
          Open {method === "venmo" ? "Venmo" : "Cash App"} with {money(line.owed)} filled in</a>}
        {(method === "venmo" || method === "cashapp" || method === "zelle") && !link && (
          handle ? <p className="text-sm">Send to <span className="font-semibold">{handle}</span>{method === "zelle" ? " in your bank's app" : ""}, then mark it paid.</p>
            : <p className="text-sm text-mute">Add {line.name}&apos;s {PAY_METHODS.find((m) => m.value === method)?.label} on the Crew tab for a one-tap link next time.</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <TextField label={method === "check" ? "Check #" : "Reference (optional)"} value={reference} onChange={(v) => setReference(v.slice(0, 100))} />
          <label className="block"><span className="mb-1.5 block text-[13px] font-medium text-mute">Paid on</span>
            <input type="date" value={paidOn} onChange={(e) => setPaidOn(e.target.value || todayYmd())} className="h-12 w-full rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none" /></label>
        </div>
        <Button onClick={pay}><Check className="h-5 w-5" />Mark {money(line.owed)} paid</Button>
        <p className="text-xs text-subtle">This records the payment and marks these days paid. It doesn&apos;t send money.</p>
      </div>
    </Modal>
  );
}

/* ---------- Crew (people + settings) ---------- */

const blankWorker = (): Partial<Worker> => ({ name: "", kind: "employee", rate: 0 });

function People({ workers, entries, settings, setSettings, showToast }: {
  workers: Worker[]; entries: TimeEntry[]; settings: CrewSettings; setSettings: (s: CrewSettings) => void; showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<Worker> | null>(null);
  const [biz] = useBusiness();
  const { jobs } = useJobs();
  const [showInactive, setShowInactive] = useState(false);
  const list = workers.filter((w) => showInactive || !w.inactive).sort((a, b) => Number(!!a.inactive) - Number(!!b.inactive) || a.name.localeCompare(b.name));

  const invite = async (w: Worker) => {
    const open = jobs.filter((j) => j.status !== "lost" && j.status !== "paid" && !j.diy)
      .sort((a, b) => Number(b.status === "won") - Number(a.status === "won") || b.updatedAt.localeCompare(a.updatedAt));
    const url = `${window.location.origin}${BASE}/timesheet/#${inviteHash(w, biz.name, open.map((j) => ({ id: j.id, name: j.name })))}`;
    const text = `${w.name.split(" ")[0]}, log your hours and daily work here, then tap Send to boss:`;
    try {
      if (navigator.share) { await navigator.share({ title: "Your timesheet", text, url }); return; }
    } catch (e) { if ((e as Error).name === "AbortError") return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); showToast("Invite link copied. Text it to them."); }
    catch { prompt("Copy this link and text it to them:", url); }
  };

  return (
    <>
      <Card>
        <Label>How it works</Label>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm text-mute">
          <li>Add each employee and sub with their pay rate, then send them their invite link.</li>
          <li>They log each day on their phone: hours, what they worked on, what got done, photos and videos. Then they tap <span className="font-semibold text-fg">Send to boss</span>, which texts or emails you a timecard file.</li>
          <li>Open the file with the <span className="font-semibold text-fg">+ Timecard</span> button. Approve the days, then pay from the Pay tab.</li>
        </ol>
        <p className="mt-2 text-xs text-subtle">No phone? Use <span className="font-semibold">Log time</span> on Timecards to fill in their days on yours.</p>
      </Card>

      <Button onClick={() => setEditing(blankWorker())}><Plus className="h-5 w-5" />Add employee or sub</Button>

      {list.length > 0 && (
        <Card flush>
          <ul className="divide-y divide-line">
            {list.map((w) => {
              const days = entries.filter((e) => e.workerId === w.id).length;
              return (
                <li key={w.id} className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2"><span className="truncate font-semibold">{w.name}</span>{w.inactive && <Pill>Inactive</Pill>}<Pill tone={w.kind === "sub" ? "hat" : "neutral"}>{w.kind === "sub" ? "Sub" : "Employee"}</Pill></div>
                      <div className="truncate text-xs text-subtle">{[w.role, w.company, w.rate ? `${money(w.rate)}/hr` : "No pay rate", `${days} ${days === 1 ? "day" : "days"} logged`].filter(Boolean).join(" · ")}</div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button size="md" variant="secondary" onClick={() => invite(w)}><Share className="h-5 w-5" />Send invite link</Button>
                    <Link href={`/timesheet?w=${w.id}`} className="inline-flex h-11 items-center rounded-xl px-4 text-[15px] font-semibold text-mute active:bg-surface-2">Log time</Link>
                    <Button size="md" variant="ghost" onClick={() => setEditing(w)}>Edit</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {workers.some((w) => w.inactive) && <button type="button" className="px-1 text-left text-sm font-semibold text-subtle underline" onClick={() => setShowInactive((v) => !v)}>{showInactive ? "Hide" : "Show"} inactive people</button>}

      <PaySettings settings={settings} setSettings={setSettings} />

      {editing && <WorkerEditor w={editing} onClose={() => setEditing(null)} onSave={(w) => {
        if (w.id) workersRepo.save(w as Worker); else workersRepo.create(w as Worker);
        setEditing(null);
        showToast(w.id ? "Saved" : `${w.name} added. Send them their invite link.`);
      }} />}
    </>
  );
}

function WorkerEditor({ w, onSave, onClose }: { w: Partial<Worker>; onSave: (w: Partial<Worker> & { name: string }) => void; onClose: () => void }) {
  const [f, setF] = useState<Partial<Worker>>(w);
  const [rate, setRate] = useState(w.rate ? String(w.rate) : "");
  const set = (p: Partial<Worker>) => setF((x) => ({ ...x, ...p }));
  const kind = (f.kind ?? "employee") as WorkerKind;
  return (
    <Modal open onClose={onClose} title={w.id ? `Edit ${w.name}` : "Add someone"}>
      <form className="flex flex-col gap-3" onSubmit={(e) => {
        e.preventDefault();
        if (!f.name?.trim()) return;
        const r = parseFloat(rate);
        onSave({ ...f, name: f.name.trim().slice(0, 200), rate: Number.isFinite(r) && r > 0 ? Math.min(r, 10000) : 0 });
      }}>
        <TextField label="Name" value={f.name ?? ""} onChange={(v) => set({ name: v })} />
        <Segmented label="Type" value={kind} onChange={(v) => set({ kind: v })} options={[{ value: "employee", label: "Employee (W-2)" }, { value: "sub", label: "Sub (1099)" }]} />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label={kind === "sub" ? "Bills per hour" : "Pay per hour"} prefix="$" unit="/ hr" value={rate} onChange={setRate} />
          <TextField label={kind === "sub" ? "Trade" : "Role"} value={f.role ?? ""} onChange={(v) => set({ role: v.slice(0, 200) })} placeholder={kind === "sub" ? "Electrician" : "Drywall finisher"} />
        </div>
        {kind === "sub" && <TextField label="Company" value={f.company ?? ""} onChange={(v) => set({ company: v.slice(0, 300) })} />}
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Phone" type="tel" value={f.phone ?? ""} onChange={(v) => set({ phone: v.slice(0, 50) })} />
          <TextField label="Email" type="email" value={f.email ?? ""} onChange={(v) => set({ email: v.slice(0, 300) })} />
        </div>
        <details className="rounded-xl border border-line p-3">
          <summary className="cursor-pointer text-sm font-semibold">How you pay them (optional)</summary>
          <div className="mt-3 flex flex-col gap-3">
            <SelectField label="Usually paid by" value={f.payMethod ?? (kind === "employee" ? "payroll" : "check")} onChange={(v: PayMethod) => set({ payMethod: v })} options={PAY_METHODS} />
            <div className="grid grid-cols-2 gap-3">
              <TextField label="Venmo username" value={f.venmo ?? ""} onChange={(v) => set({ venmo: v.slice(0, 100) })} placeholder="@name" />
              <TextField label="Cash App $cashtag" value={f.cashApp ?? ""} onChange={(v) => set({ cashApp: v.slice(0, 100) })} placeholder="$name" />
            </div>
            <TextField label="Zelle phone or email" value={f.zelle ?? ""} onChange={(v) => set({ zelle: v.slice(0, 300) })} />
          </div>
        </details>
        {w.id && <Segmented label="Active" value={!f.inactive} onChange={(v) => set({ inactive: !v })} options={[{ value: true, label: "Active" }, { value: false, label: "Not working for me now" }]} />}
        <Button type="submit" disabled={!f.name?.trim()}>{w.id ? "Save" : "Add"}</Button>
      </form>
    </Modal>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function PaySettings({ settings, setSettings }: { settings: CrewSettings; setSettings: (s: CrewSettings) => void }) {
  const [burden, setBurden] = useState<string | null>(null);
  const upd = (p: Partial<CrewSettings>) => setSettings({ ...settings, ...p });
  return (
    <details className="group rounded-2xl border border-line bg-surface">
      <summary className="flex min-h-14 cursor-pointer items-center px-4 text-xs font-semibold uppercase tracking-[0.08em] text-mute">Pay rules</summary>
      <div className="flex flex-col gap-4 border-t border-line p-4">
        <SelectField label="Overtime" value={settings.overtimeRule} onChange={(v: OvertimeRule) => upd({ overtimeRule: v })} options={[
          { value: "federal", label: "Over 40 hrs a week at 1.5x (federal)" },
          { value: "california", label: "California: daily 8/12 hrs, weekly 40, 7th day" },
          { value: "none", label: "No overtime (straight time)" },
        ]} />
        <p className="-mt-2 text-xs text-subtle">Federal rule from the Fair Labor Standards Act; California from Labor Code section 510. Some other states (for example Alaska, Nevada, Colorado) have daily overtime too: check your state labor department. Subs never get overtime here.</p>
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Workweek starts" value={settings.weekStartsOn} onChange={(v: number) => upd({ weekStartsOn: v })} options={DAYS.map((d, i) => ({ value: i, label: d }))} />
          <SelectField label="Pay period" value={settings.payPeriod} onChange={(v: "weekly" | "biweekly") => upd({ payPeriod: v, periodAnchor: periodFor(todayYmd(), { ...settings, payPeriod: "weekly" }).start })}
            options={[{ value: "weekly", label: "Weekly" }, { value: "biweekly", label: "Every 2 weeks" }]} />
        </div>
        <NumberField label="Employer cost on top of employee pay" unit="%" value={burden ?? String(settings.burdenPct)} onChange={(v) => { setBurden(v); const n = parseFloat(v); upd({ burdenPct: Number.isFinite(n) && n >= 0 ? Math.min(n, 200) : 0 }); }}
          onBlur={() => setBurden(null)}
          hint="Used for labor cost and job costing, not pay. 7.65% is the employer's Social Security + Medicare (IRS). Add your workers' comp, unemployment tax and insurance rates for the real number." />
      </div>
    </details>
  );
}
