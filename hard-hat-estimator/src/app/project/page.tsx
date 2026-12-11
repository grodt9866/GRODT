"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Card, Label, Page, Pill, SelectField, TopBar, money } from "@/components/ui";
import { Download, Plus, Search } from "@/components/icons";
import { RecordSheet, type Ctx } from "@/components/pm/editors";
import { ProjectCloudCard, SignInSheet, TeamAccess } from "@/components/cloud/CloudPanels";
import { cloudEnabled } from "@/lib/cloud/api";
import { joinShared, useSession } from "@/lib/cloud/useCloud";
import { Empty, ProjectIdContext, StatusPill, Thumb, fmtDate, fmtTime } from "@/components/pm/kit";
import { useJobs, jobsRepo } from "@/lib/jobs";
import { useBusiness } from "@/lib/business";
import { useMe, useProject, isMine } from "@/lib/pm/hooks";
import { currentRev, isOverdue, manHours, NUMBERED, staleRevision } from "@/lib/pm/logic";
import { DISCIPLINES, SECTIONS, SINGULAR, isDone, type SectionId } from "@/lib/pm/schema";
import { pm, titleOf } from "@/lib/pm/store";
import { ROLES, type PMRecord, type RecordOf, type RecordType } from "@/lib/pm/types";

type Target = PMRecord | { type: RecordType; preset?: Partial<PMRecord> } | null;

function Workspace() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id") ?? "";
  const section = (SECTIONS.find((s) => s.id === params.get("s"))?.id ?? "overview") as SectionId;
  const { jobs, loaded } = useJobs();
  const job = jobs.find((j) => j.id === id);
  const [biz] = useBusiness();
  const data = useProject(job ? id : "");
  const who = useMe(id, data, biz.name || "");
  const [target, setTarget] = useState<Target>(null);

  // Open a record named in the link (?r=…), e.g. from the activity history.
  const wanted = params.get("r");
  useEffect(() => { if (wanted && data.loaded) { const r = data.byId(wanted); if (r) setTarget(r); } }, [wanted, data]);

  const go = (s: SectionId) => router.replace(`/project?id=${id}${s === "overview" ? "" : `&s=${s}`}`, { scroll: false });
  const ctx: Ctx = { projectId: id, data, me: who.me, name: who.name, can: who.can, open: setTarget };

  if (!loaded) return null;
  if (!job) return <NotHere id={id} />;

  const visible = SECTIONS.filter((s) => !("type" in s) || who.can("view", s.type));
  return (
    <ProjectIdContext.Provider value={id}>
    <div data-wide className="flex flex-col">
      <TopBar title={job.name} back={`/jobs/view?id=${id}`} />
      <div className="lg:flex lg:gap-6 lg:px-4">
        <nav aria-label="Project sections" className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 border-b border-line bg-ink/95 backdrop-blur-md lg:top-20 lg:h-fit lg:w-52 lg:shrink-0 lg:border-0 lg:bg-transparent lg:pt-4">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto px-4 py-2 lg:flex-col lg:px-0">
            {visible.map((s) => (
              <li key={s.id}><button type="button" onClick={() => go(s.id)} aria-current={section === s.id ? "page" : undefined}
                className={`h-10 whitespace-nowrap rounded-xl px-3 text-sm font-semibold lg:w-full lg:text-left ${section === s.id ? "bg-hat text-black" : "text-mute active:bg-surface-2 lg:hover:bg-surface-2"}`}>
                {s.label}{"type" in s && <Count n={openCount(data, s.type)} />}
              </button></li>
            ))}
            <li className="lg:mt-3 lg:border-t lg:border-line lg:pt-3"><Link href={`/jobs/view?id=${id}`} className="flex h-10 items-center whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-mute active:bg-surface-2">Estimate &amp; quote</Link></li>
          </ul>
        </nav>
        <div className="min-w-0 flex-1">
          <Page>
            {data.error ? <Card><p className="text-sm text-bad">{data.error} Private browsing can block it; try a normal window.</p></Card>
              : !data.loaded ? <p className="text-sm text-mute">Loading…</p>
              : <SectionView section={section} ctx={ctx} jobId={id} go={go} role={who.role} setMe={who.setMe} shared={who.shared} />}
          </Page>
        </div>
      </div>
      <RecordSheet target={target} ctx={ctx} onClose={() => { setTarget(null); if (wanted) router.replace(`/project?id=${id}${section === "overview" ? "" : `&s=${section}`}`, { scroll: false }); }} />
    </div>
    </ProjectIdContext.Provider>
  );
}

const Count = ({ n }: { n: number }) => (n ? <span className="tnum ml-1.5 rounded-full bg-surface-2 px-1.5 text-xs text-mute">{n}</span> : null);

function openCount(data: ReturnType<typeof useProject>, type: RecordType): number {
  if (type === "member" || type === "drawing" || type === "document" || type === "dailylog" || type === "meeting" || type === "photo") return 0;
  return data.of(type).filter((r) => "status" in r && !isDone(type, r.status)).length;
}

function SectionView({ section, ctx, jobId, go, role, setMe, shared }: { section: SectionId; ctx: Ctx; jobId: string; go: (s: SectionId) => void; role: string; setMe: (id: string) => void; shared: boolean }) {
  switch (section) {
    case "overview": return <Overview ctx={ctx} jobId={jobId} go={go} />;
    case "activity": return <ActivityFeed ctx={ctx} />;
    case "team": return <Team ctx={ctx} role={role} setMe={setMe} shared={shared} />;
    case "photo": return <Photos ctx={ctx} />;
    default: return <RecordList type={section} ctx={ctx} />;
  }
}

/* ---------- Lists ---------- */

function Header({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="display text-[28px] leading-none">{title}</h2><div className="flex gap-2">{children}</div></div>;
}

function NewButton({ ctx, type, preset, label }: { ctx: Ctx; type: RecordType; preset?: Partial<PMRecord>; label?: string }) {
  if (!ctx.can("create", type)) return null;
  return <Button size="md" onClick={() => ctx.open({ type, preset })}><Plus className="h-5 w-5" />{label ?? `New ${SINGULAR[type]}`}</Button>;
}

const today = () => new Date().toISOString().slice(0, 10);

function RecordList({ type, ctx }: { type: Exclude<RecordType, "member" | "company" | "photo">; ctx: Ctx }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"open" | "mine" | "all">(type === "drawing" || type === "document" || type === "dailylog" || type === "meeting" ? "all" : "open");
  const hasStatus = type !== "drawing" && type !== "dailylog" && type !== "meeting";
  const members = ctx.data.of("member");
  const name = (mid?: string) => members.find((m) => m.id === mid)?.name;
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (ctx.data.of(type) as PMRecord[])
      .filter((r) => !needle || JSON.stringify(r).toLowerCase().includes(needle))
      .filter((r) => filter === "all" || (filter === "open" ? !("status" in r) || !isDone(type, r.status) : isMine(r, ctx.me, ctx.name)))
      .sort((a, b) => {
        if (a.type === "drawing" && b.type === "drawing") return a.sheet.localeCompare(b.sheet, undefined, { numeric: true });
        if (a.type === "dailylog" && b.type === "dailylog") return b.date.localeCompare(a.date);
        if (a.type === "meeting" && b.type === "meeting") return b.date.localeCompare(a.date);
        if (a.type === "document" && b.type === "document") return a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name);
        return (b.number ?? 0) - (a.number ?? 0);
      });
  }, [ctx.data, type, q, filter, ctx.me, ctx.name]);

  const label = SECTIONS.find((s) => s.id === type)!.label;
  const todays = type === "dailylog" ? ctx.data.of("dailylog").find((l) => l.date === today()) : undefined;
  return (
    <>
      <Header title={label}>
        {type === "dailylog" && ctx.can("create", "dailylog") ? (todays ? <Button size="md" onClick={() => ctx.open(todays)}>Open today&apos;s log</Button> : <NewButton ctx={ctx} type="dailylog" label="Start today's log" />)
          : <NewButton ctx={ctx} type={type} />}
      </Header>
      <div className="flex flex-wrap gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-ink px-3">
          <Search className="h-5 w-5 shrink-0 text-subtle" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label.toLowerCase()}`} className="min-w-0 flex-1 bg-transparent text-base outline-none" />
        </label>
        {hasStatus && <div className="flex h-11 gap-1 rounded-xl border border-line p-1" role="radiogroup" aria-label="Show">
          {(["open", "mine", "all"] as const).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className={`rounded-lg px-3 text-sm font-semibold ${filter === f ? "bg-hat text-black" : "text-mute"}`}>{f === "open" ? "Open" : f === "mine" ? "Mine" : "All"}</button>
          ))}
        </div>}
      </div>
      {rows.length ? (
        <Card flush>
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r.id}><button type="button" onClick={() => ctx.open(r)} className="flex w-full items-start gap-3 px-4 py-3 text-left active:bg-surface-2 lg:hover:bg-surface-2">
                <Line r={r} ctx={ctx} name={name} />
              </button></li>
            ))}
          </ul>
        </Card>
      ) : <Empty>{q || filter !== "all" ? `Nothing matches. Try "All".` : EMPTY[type]}</Empty>}
    </>
  );
}

const EMPTY: Record<string, string> = {
  drawing: "Upload your plan sheets. Each sheet keeps every revision, and RFIs and punch items point at the exact one.",
  document: "Contracts, permits, specs and reports, with versions and approvals.",
  rfi: "Questions to the architect or engineer, tied to the drawing and revision they're about.",
  submittal: "Shop drawings, product data and samples, with review decisions.",
  task: "Who does what by when. Meeting items can turn into tasks.",
  dailylog: "One log per day: crews, hours, work done, delays, safety and photos.",
  punch: "Items to fix before closeout, with photos and who's on it.",
  meeting: "Minutes with attendees and action items.",
};

function Due({ due, done }: { due: string; done: boolean }) {
  if (!due) return null;
  return <span className={isOverdue(due, done) ? "font-semibold text-bad" : ""}>{isOverdue(due, done) ? "Overdue · " : "Due "}{fmtDate(due)}</span>;
}

function Line({ r, ctx, name }: { r: PMRecord; ctx: Ctx; name: (id?: string) => string | undefined }) {
  const meta = (parts: ReactNode[]) => <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-subtle">{parts.filter(Boolean).map((p, i) => <span key={i}>{p}</span>)}</div>;
  const main = (title: ReactNode, sub: ReactNode, right?: ReactNode) => (
    <><div className="min-w-0 flex-1"><div className="truncate font-semibold">{title}</div>{sub}</div>{right}</>
  );
  switch (r.type) {
    case "drawing": {
      const cur = currentRev(r);
      const open = ctx.data.of("rfi").filter((x) => x.drawingId === r.id && x.status !== "closed").length;
      return main(<><span className="tnum">{r.sheet}</span> {r.title}</>, meta([DISCIPLINES.find((d) => d.value === r.discipline)?.label, cur ? `Rev ${cur.rev} · ${fmtDate(cur.issuedAt)}` : "No sheet yet", open ? `${open} open RFI${open > 1 ? "s" : ""}` : null]));
    }
    case "document": return main(r.name, meta([r.folder, `${r.versions.length} version${r.versions.length === 1 ? "" : "s"}`]), <StatusPill type="document" status={r.status} />);
    case "rfi": {
      const stale = staleRevision(r, ctx.data.byId(r.drawingId) as RecordOf<"drawing"> | undefined);
      const dr = ctx.data.byId(r.drawingId) as RecordOf<"drawing"> | undefined;
      return main(<>RFI {r.number}: {r.subject}</>, meta([name(r.assigneeId) && `Ball in court: ${name(r.assigneeId)}`, <Due key="d" due={r.due} done={r.status !== "open"} />, dr && `${dr.sheet} Rev ${r.drawingRev}`, stale && <span key="s" className="font-semibold text-hat-ink">Drawing now Rev {stale}</span>]), <StatusPill type="rfi" status={r.status} />);
    }
    case "submittal": return main(<>Submittal {r.number}: {r.title}</>, meta([r.specSection, (ctx.data.byId(r.companyId) as RecordOf<"company"> | undefined)?.name, <Due key="d" due={r.due} done={isDone("submittal", r.status)} />]), <StatusPill type="submittal" status={r.status} />);
    case "task": return main(r.title, meta([name(r.assigneeId), <Due key="d" due={r.due} done={r.status === "done"} />]), <StatusPill type="task" status={r.status} />);
    case "dailylog": return main(fmtDate(r.date), meta([r.weather, `${r.crews.length} crew${r.crews.length === 1 ? "" : "s"} · ${manHours(r)} man-hours`, r.photoIds.length ? `${r.photoIds.length} photos` : null, r.delays && <span key="x" className="font-semibold text-hat-ink">Delay noted</span>]));
    case "punch": return main(<>#{r.number} {r.title}</>, meta([r.location, name(r.assigneeId), <Due key="d" due={r.due} done={r.status !== "open"} />]), <StatusPill type="punch" status={r.status} />);
    case "meeting": return main(<>Meeting {r.number}: {r.title}</>, meta([fmtDate(r.date), `${r.attendeeIds.length} attended`, `${r.items.length} items`]));
    default: return main(titleOf(r), null);
  }
}

/* ---------- Photos ---------- */
function Photos({ ctx }: { ctx: Ctx }) {
  const photos = ctx.data.of("photo").sort((a, b) => b.takenAt.localeCompare(a.takenAt) || b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <Header title="Photos"><NewButton ctx={ctx} type="photo" label="Add photo" /></Header>
      {photos.length ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {photos.map((p) => (
            <button key={p.id} type="button" onClick={() => ctx.open(p)} className="text-left">
              <Thumb fileId={p.fileId} alt={p.caption || p.name} className="aspect-square w-full rounded-xl" />
              <span className="mt-1 block truncate text-xs text-mute">{p.caption || fmtDate(p.takenAt)}</span>
            </button>
          ))}
        </div>
      ) : <Empty>Site photos with dates and captions. Photos added to daily logs and punch items show up here too.</Empty>}
    </>
  );
}

/* ---------- Team ---------- */
function Team({ ctx, role, setMe, shared }: { ctx: Ctx; role: string; setMe: (id: string) => void; shared: boolean }) {
  const members = ctx.data.of("member");
  const companies = ctx.data.of("company").sort((a, b) => a.name.localeCompare(b.name));
  const manage = ctx.can("manageTeam");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <Header title="Team">{manage && <Button size="md" onClick={() => ctx.open({ type: "member" })}><Plus className="h-5 w-5" />Add person</Button>}</Header>
      {shared ? (
        <Card><p className="text-sm">This is a shared project. You&apos;re <b>{ctx.me?.name ?? "signed in"}</b> as {ROLES.find((r) => r.value === role)?.label}; the server checks every change against that role.</p></Card>
      ) : (
        <Card>
          <SelectField label="I am" value={ctx.me?.id ?? ""} onChange={setMe} options={[{ value: "", label: "Pick yourself" }, ...members.map((m) => ({ value: m.id, label: `${m.name} (${ROLES.find((r) => r.value === m.role)?.label})` }))]} />
          <p className="mt-2 text-xs text-subtle">What you can do here follows your role ({ROLES.find((r) => r.value === role)?.label}). On a project that isn&apos;t shared, this is set per device: it keeps a crew phone simple, but it isn&apos;t security. Share the project (Overview) to make roles real.</p>
        </Card>
      )}
      <TeamAccess projectId={ctx.projectId} members={members} canManage={manage} />
      <Card flush>
        <ul className="divide-y divide-line">
          {members.map((m) => (
            <li key={m.id}><button type="button" onClick={() => ctx.open(m)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
              <div className="min-w-0 flex-1"><div className="truncate font-semibold">{m.name}{m.id === ctx.me?.id && <span className="ml-2"><Pill tone="hat">You</Pill></span>}</div>
                <div className="truncate text-xs text-subtle">{[ROLES.find((r) => r.value === m.role)?.label, m.title, (ctx.data.byId(m.companyId) as RecordOf<"company"> | undefined)?.name].filter(Boolean).join(" · ")}</div></div>
            </button></li>
          ))}
        </ul>
      </Card>
      <Header title="Companies">{manage && <Button size="md" variant="secondary" onClick={() => ctx.open({ type: "company" })}><Plus className="h-5 w-5" />Add company</Button>}</Header>
      {companies.length ? (
        <Card flush>
          <ul className="divide-y divide-line">
            {companies.map((c) => {
              const lapsed = c.insuranceExpires && c.insuranceExpires < today;
              return <li key={c.id}><button type="button" onClick={() => ctx.open(c)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2">
                <div className="min-w-0 flex-1"><div className="truncate font-semibold">{c.name}</div><div className="truncate text-xs text-subtle">{[c.trade, c.contact, c.phone].filter(Boolean).join(" · ")}</div></div>
                {lapsed && <span className="text-xs font-semibold text-bad">Insurance expired</span>}
              </button></li>;
            })}
          </ul>
        </Card>
      ) : <Empty>Your subs, suppliers, designers and client. Companies are shared by all your projects.</Empty>}
    </>
  );
}

/* ---------- Activity ---------- */
function ActivityFeed({ ctx }: { ctx: Ctx }) {
  const activity = ctx.data.activity;
  const days = useMemo(() => {
    const m = new Map<string, typeof activity>();
    for (const a of activity) { const d = a.at.slice(0, 10); m.set(d, [...(m.get(d) ?? []), a]); }
    return [...m.entries()];
  }, [activity]);
  return (
    <>
      <Header title="Activity" />
      <p className="text-sm text-mute">Every change on this project: who, when and what. Records keep their earlier versions too.</p>
      {days.length ? days.map(([d, list]) => (
        <div key={d}>
          <Label>{fmtDate(d)}</Label>
          <Card flush><ul className="divide-y divide-line">
            {list.map((a) => {
              const rec = ctx.data.byId(a.ref.id);
              return <li key={a.id} className="px-4 py-3 text-sm">
                <div><b>{a.by}</b> {a.action} {a.title.startsWith(`${NUMBERED[a.ref.type] ?? "\u0000"} `) ? "" : `${SINGULAR[a.ref.type] ?? "record"} `}{rec ? <button type="button" className="font-semibold text-hat-ink underline underline-offset-2" onClick={() => ctx.open(rec)}>{a.title}</button> : <span className="font-semibold">{a.title}</span>}</div>
                {a.changes.length > 0 && <div className="mt-0.5 text-xs text-mute">{a.changes.join(" · ")}</div>}
                <div className="text-xs text-subtle">{fmtTime(a.at)}</div>
              </li>;
            })}
          </ul></Card>
        </div>
      )) : <Empty>Nothing yet.</Empty>}
    </>
  );
}

/* ---------- Overview ---------- */
function Tile({ label, value, sub, tone, onClick }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "bad"; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-2xl border border-line bg-surface p-4 text-left active:bg-surface-2 lg:hover:bg-surface-2">
      <div className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">{label}</div>
      <div className={`display tnum mt-1 text-[32px] leading-none ${tone === "bad" ? "text-bad" : ""}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-subtle">{sub}</div>}
    </button>
  );
}

function Overview({ ctx, jobId, go }: { ctx: Ctx; jobId: string; go: (s: SectionId) => void }) {
  const { data } = ctx;
  const job = jobsRepo.get(jobId)!;
  const t = new Date().toISOString().slice(0, 10);
  const openOf = (type: RecordType) => data.records.filter((r) => r.type === type && "status" in r && !isDone(type, r.status));
  const overdue = data.records.filter((r) => "due" in r && "status" in r && isOverdue(r.due, isDone(r.type, r.status) || (r.type === "rfi" && r.status !== "open") || (r.type === "punch" && r.status !== "open"), t));
  const mine = data.records.filter((r) => "status" in r && !isDone(r.type, r.status) && (r as { assigneeId?: string }).assigneeId && (r as { assigneeId?: string }).assigneeId === ctx.me?.id);
  const lastLog = data.of("dailylog").sort((a, b) => b.date.localeCompare(a.date))[0];
  const cos = job.changeOrders ?? [];
  const coTotal = cos.reduce((s, c) => s + c.amount, 0);
  const quoted = job.priceLock?.total;
  const fileRef = useRef<HTMLInputElement>(null);

  const exportIt = async () => {
    const blob = await pm.exportProject(jobId, job);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `${job.name.replace(/[^\w -]+/g, "").trim() || "project"} project.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
  };
  const importIt = async (f: File) => {
    try {
      const d = JSON.parse(await f.text());
      if (d?.app !== "hard-hat-estimator" || d.kind !== "project" || !Array.isArray(d.records)) throw new Error();
      if (!confirm(`Add ${d.records.length} records from "${d.job?.name ?? f.name}" to this project? Records with the same id are replaced.`)) return;
      await pm.importProject(d, jobId, ctx.name);
    } catch { alert("That file isn't a Hard Hat Estimator project file."); }
  };

  return (
    <>
      <Header title="Overview" />
      {(job.address || job.client) && <p className="-mt-2 text-sm text-mute">{[job.client, job.address].filter(Boolean).join(" · ")}</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Open RFIs" value={openOf("rfi").length} onClick={() => go("rfi")} sub={`${data.of("rfi").length} total`} />
        <Tile label="Submittals in play" value={openOf("submittal").length} onClick={() => go("submittal")} />
        <Tile label="Open punch" value={openOf("punch").length} onClick={() => go("punch")} />
        <Tile label="Overdue" value={overdue.length} tone={overdue.length ? "bad" : undefined} sub="RFIs, submittals, tasks, punch" onClick={() => go(overdue[0]?.type === "submittal" ? "submittal" : overdue[0]?.type === "punch" ? "punch" : overdue[0]?.type === "task" ? "task" : "rfi")} />
      </div>
      {ctx.can("viewMoney") && (
        <Card>
          <Label right={<Link href={`/jobs/view?id=${jobId}`} className="text-sm font-semibold text-hat-ink underline">Open estimate</Link>}>Contract</Label>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div><div className="text-xs text-mute">Quoted</div><div className="tnum font-semibold">{quoted !== undefined ? money(quoted) : "Not sent"}</div></div>
            <div><div className="text-xs text-mute">Change orders ({cos.length})</div><div className="tnum font-semibold">{money(coTotal)}</div></div>
            <div><div className="text-xs text-mute">Contract now</div><div className="tnum font-semibold">{quoted !== undefined ? money(quoted + coTotal) : "—"}</div></div>
          </div>
          {data.of("rfi").some((r) => r.costImpact && !r.changeOrderId) && <p className="mt-2 text-xs text-hat-ink">RFIs with a cost impact not on a change order yet: {money(data.of("rfi").filter((r) => !r.changeOrderId).reduce((s, r) => s + (r.costImpact || 0), 0))}.</p>}
        </Card>
      )}
      <Card>
        <Label right={ctx.can("create", "dailylog") && <button type="button" className="text-sm font-semibold text-hat-ink underline" onClick={() => { const l = data.of("dailylog").find((x) => x.date === t); ctx.open(l ?? { type: "dailylog" }); }}>{data.of("dailylog").some((x) => x.date === t) ? "Open today's log" : "Start today's log"}</button>}>Field</Label>
        {lastLog ? <p className="text-sm">Last daily log {fmtDate(lastLog.date)}: {lastLog.crews.length} crew{lastLog.crews.length === 1 ? "" : "s"}, {manHours(lastLog)} man-hours.{lastLog.delays && <span className="block text-hat-ink">Delay: {lastLog.delays}</span>}</p> : <p className="text-sm text-mute">No daily logs yet.</p>}
      </Card>
      <Card>
        <Label>On my plate</Label>
        {mine.length ? <ul className="divide-y divide-line">{mine.slice(0, 8).map((r) => (
          <li key={r.id}><button type="button" onClick={() => ctx.open(r)} className="flex w-full items-center gap-2 py-2.5 text-left text-sm"><span className="flex-1 truncate">{titleOf(r)}</span>{"due" in r && <Due due={r.due} done={false} />}</button></li>
        ))}</ul> : <p className="text-sm text-mute">Nothing assigned to you{ctx.me ? "" : ". Pick yourself on the Team page"}.</p>}
      </Card>
      <Card>
        <Label right={<button type="button" className="text-sm font-semibold text-hat-ink underline" onClick={() => go("activity")}>All activity</button>}>Recent activity</Label>
        {data.activity.length ? <ul className="flex flex-col gap-1.5 text-sm">{data.activity.slice(0, 6).map((a) => <li key={a.id} className="truncate"><span className="text-subtle">{fmtTime(a.at)}</span> · {a.by} {a.action} {a.title}</li>)}</ul> : <p className="text-sm text-mute">Nothing yet. Start with your drawings or a daily log.</p>}
      </Card>
      <ProjectCloudCard job={job} me={ctx.me} canManage={ctx.can("manageTeam")} />
      <Card>
        <Label>Project file</Label>
        <p className="text-sm text-mute">This project lives on this device. Save a project file (records, drawings, documents and photos) to keep a copy or open it on another device.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="md" variant="secondary" onClick={exportIt}><Download className="h-5 w-5" />Save project file</Button>
          {ctx.can("manageTeam") && <Button size="md" variant="ghost" onClick={() => fileRef.current?.click()}>Open a project file</Button>}
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) importIt(f); }} />
        </div>
      </Card>
      <p className="px-1 text-xs text-subtle">{data.records.length} records on this project.</p>
    </>
  );
}

/** The project isn't on this device: maybe it was shared with the signed-in person. */
function NotHere({ id }: { id: string }) {
  const { email, ready } = useSession();
  const [state, setState] = useState<"idle" | "joining" | "none" | "error">("idle");
  const [signIn, setSignIn] = useState(false);
  useEffect(() => {
    if (!cloudEnabled || !email || !id) return;
    setState("joining");
    joinShared(id).then((ok) => setState(ok ? "idle" : "none")).catch(() => setState("error"));
  }, [email, id]);
  return (
    <><TopBar title="Project" back="/jobs" /><Page><Card>
      {state === "joining" ? <p className="text-sm text-mute">Opening the shared project…</p>
        : cloudEnabled && ready && !email ? (
          <><p className="text-sm text-mute">This project isn&apos;t on this device. If someone shared it with you, sign in with the email they invited.</p>
            <div className="mt-3"><Button size="md" onClick={() => setSignIn(true)}>Sign in</Button></div></>
        ) : <p className="text-sm text-mute">{state === "error" ? "Couldn't reach the shared project. Check your connection and try again." : state === "none" && email ? `This project isn't shared with ${email}, or it was deleted.` : "This project isn't on this device. It may have been deleted."}</p>}
      <Link href="/jobs" className="mt-3 inline-block font-semibold text-hat-ink underline">Back to My Jobs</Link>
    </Card></Page><SignInSheet open={signIn} onClose={() => setSignIn(false)} /></>
  );
}

export default function ProjectPage() {
  return <Suspense fallback={null}><Workspace /></Suspense>;
}
