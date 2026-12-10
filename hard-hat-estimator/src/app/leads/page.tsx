"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { BASE_PATH } from "@/lib/brand";
import { jobsRepo, useJobs, type CalculatorId } from "@/lib/jobs";
import { usePlan } from "@/lib/pro";
import { readJSON, useStored, writeJSON } from "@/lib/storage";
import { LEAD_CITIES, leadCity, type LeadCity } from "@/lib/leadCities";
import { bidPlan, bidQuery, calcsFor, type PlanFacts } from "@/lib/leadBid";
import {
  LEAD_STATUSES, advanceSeen, leadKey, seenKey, statusLabel, trackerRepo, useTracker, withJobStatus,
  type LeadSnapshot, type LeadStatus, type SeenState, type TrackedLead,
} from "@/lib/leadTracker";
import { Button, Footer, Modal, Page, Pill, Segmented, SelectField, TabBar, TextField, TopBar, money } from "@/components/ui";
import { Briefcase, Building, CALC_ICONS, ChevronRight, External, Info, Pin, Trash } from "@/components/icons";
import ProGate from "@/components/ProGate";

type Trade = "roofing" | "facade" | "drywall" | "paint" | "concrete";
interface OpenJob {
  id: string; addr: string; region: string; zip: string; area: string; cost: number; url?: string;
  type: string; status: string; filed: string; approved: string; desc: string; bldg: string; trades: Trade[]; unsafe?: string;
  facts?: PlanFacts; isNew?: boolean; issued?: string; gc?: string;
}
interface UnsafeFacade { bin: string; addr: string; region: string; url: string; filed: string; wall: string; planFiled?: boolean }
interface LeadData { updated: string; kind?: "filed" | "issued"; source: string; minCost: number; days: number; jobs: OpenJob[]; unsafe?: UnsafeFacade[] }
type View = "plans" | "unsafe" | "mine";
type ListFilter = "all" | "new" | "untracked" | "tracked";

const TRADE_LABEL: Record<Trade, string> = { drywall: "Drywall & interiors", paint: "Paint", concrete: "Concrete", roofing: "Roofing", facade: "Facade & masonry" };
const CALC_LABEL: Record<CalculatorId, string> = { drywall: "Drywall", paint: "Paint", concrete: "Concrete", framing: "Framing", roofing: "Roofing" };
const PAGE = 25;

const daysAgo = (d: string) => Math.max(0, Math.round((Date.now() - Date.parse(d + "T12:00:00")) / 86400000));
const ago = (d: string) => { const n = daysAgo(d); return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };
const longDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const mapLink = (addr: string, place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${addr}, ${place}`)}`;
const linkBtn = "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line";
const dollars = (n: number) => money(n).replace(/\.00$/, "");
const placeOf = (c: LeadCity) => `${c.name === "New York City" ? "New York" : c.name}, ${c.state}`;
const size = (cost: number, sqft?: number) => (cost > 0 ? { big: dollars(cost), small: "on the plan" } : sqft ? { big: `${sqft.toLocaleString()} sq ft`, small: "of work" } : null);

const snapOf = (j: OpenJob, c: LeadCity): LeadSnapshot => ({
  addr: j.addr, place: `${[...new Set([j.area, j.region])].filter(Boolean).join(", ") || c.name}${j.zip ? " " + j.zip : ""}`,
  cost: j.cost, sqft: j.facts?.sqft, desc: j.desc, url: j.url, filed: j.filed, issued: j.issued, trades: j.trades, gc: j.gc,
  facts: j.facts, isNew: j.isNew,
});

export default function LeadsPage() {
  const router = useRouter();
  const { can } = usePlan();
  const [cityId, setCityId] = useStored<string>("leads-city", LEAD_CITIES[0].id);
  const city = leadCity(cityId);
  const [data, setData] = useState<LeadData | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewPick, setView] = useStored<View>("leads-view", "plans");
  const view: View = viewPick === "unsafe" && !city.unsafeFacades ? "plans" : viewPick;
  const [trade, setTrade] = useStored<Trade | "all">("leads-trade", "all");
  const [regionPick, setBoro] = useStored<string>("leads-region", "all");
  const [minCost, setMinCost] = useStored<number>("leads-min", 50000);
  const [listFilter, setListFilter] = useStored<ListFilter>("leads-list", "all");
  const [mineFilter, setMineFilter] = useStored<LeadStatus | "open" | "all">("leads-mine", "open");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [baseline, setBaseline] = useState<Set<string> | null>(null);
  const [firstVisit, setFirstVisit] = useState(false);
  const [bidding, setBidding] = useState<{ job: OpenJob; city: LeadCity } | null>(null);
  const { tracker } = useTracker();
  const { jobs: myJobs } = useJobs();

  useEffect(() => {
    let live = true;
    setData(null); setFailed(false); setBaseline(null);
    fetch(`${BASE_PATH}/data/leads/${city.id}.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: LeadData) => {
        if (!live) return;
        setData(d);
        // New since your last visit: compare with the ids seen on the last list you opened.
        const prev = readJSON<SeenState | null>(seenKey(city.id), null);
        const { next, baseline: base } = advanceSeen(prev, d.updated, d.jobs.map((j) => j.id));
        if (next !== prev) writeJSON(seenKey(city.id), next);
        setBaseline(base);
        setFirstVisit(!base);
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [city.id]);

  const kind = data?.kind ?? city.kind;
  const hasCost = useMemo(() => (data?.jobs ?? []).some((j) => j.cost > 0), [data]);
  const regions = useMemo(() => [...new Set((data?.jobs ?? []).map((j) => j.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), [data]);
  const boro = regions.includes(regionPick) ? regionPick : "all";
  useEffect(() => setShown(PAGE), [city.id, view, trade, boro, minCost, q, listFilter, mineFilter]);

  const isNewLead = (j: OpenJob) => Boolean(baseline && !baseline.has(j.id));
  const jobStatus = (t?: TrackedLead) => (t?.jobId ? myJobs.find((x) => x.id === t.jobId)?.status : undefined);
  const statusOf = (t?: TrackedLead) => (t ? withJobStatus(t.status, jobStatus(t)) : undefined);

  const needle = q.trim().toLowerCase();
  const match = (s: string) => !needle || s.toLowerCase().includes(needle);
  const baseJobs = useMemo(() => (data?.jobs ?? []).filter((j) =>
    (trade === "all" || j.trades.includes(trade)) && (boro === "all" || j.region === boro) && (!hasCost || j.cost >= minCost)
    && match(`${j.addr} ${j.area} ${j.zip} ${j.desc} ${j.gc ?? ""}`)), [data, trade, boro, minCost, needle, hasCost]); // eslint-disable-line react-hooks/exhaustive-deps
  const newCount = baseline ? baseJobs.filter(isNewLead).length : 0;
  const jobs = baseJobs.filter((j) => {
    const t = tracker[leadKey(city.id, j.id)];
    return listFilter === "new" ? isNewLead(j) : listFilter === "untracked" ? !t : listFilter === "tracked" ? Boolean(t) : true;
  });
  const unsafe = useMemo(() => (data?.unsafe ?? []).filter((u) =>
    (boro === "all" || u.region === boro) && match(`${u.addr} ${u.wall}`)), [data, boro, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = jobs.reduce((a, j) => a + j.cost, 0);

  const tracked = Object.values(tracker);
  const mine = tracked
    .filter((t) => { const s = statusOf(t)!; return mineFilter === "all" || (mineFilter === "open" ? s !== "won" && s !== "lost" : s === mineFilter); })
    .filter((t) => match(`${t.snap.addr} ${t.snap.place} ${t.snap.desc} ${t.note ?? ""}`))
    .sort((a, b) => b.at.localeCompare(a.at));

  const place = placeOf(city);
  const startJob = (addr: string, zip: string, scope: string) => {
    const job = jobsRepo.create({ name: addr, client: "", address: `${addr}, ${place}${zip ? " " + zip : ""}` });
    jobsRepo.save({ ...job, scope });
    return job.id;
  };

  /** "Bid it": reuse the lead's job if it still exists, otherwise start one; then open the calculator pre-filled. */
  const bid = (j: OpenJob, c: LeadCity, calc: CalculatorId | null) => {
    const key = leadKey(c.id, j.id);
    const prev = trackerRepo.all()[key];
    const jobId = prev?.jobId && jobsRepo.get(prev.jobId) ? prev.jobId : startJob(j.addr, j.zip, j.desc);
    trackerRepo.upsert(key, c.id, snapOf(j, c), { jobId });
    setBidding(null);
    if (!calc) { router.push(`/jobs/view/?id=${jobId}`); return; }
    router.push(`/${calc}/?${bidQuery(jobId, bidPlan(calc, j.facts, j.isNew))}`);
  };
  const onBid = (j: OpenJob) => {
    const calcs = calcsFor(j.trades);
    if (calcs.length <= 1) bid(j, city, calcs[0] ?? null);
    else setBidding({ job: j, city });
  };
  const setStatus = (j: OpenJob, s: LeadStatus | "") => {
    const key = leadKey(city.id, j.id);
    if (!s) trackerRepo.remove(key);
    else trackerRepo.upsert(key, city.id, snapOf(j, city), { status: s });
  };

  const list = view === "plans" ? jobs : view === "unsafe" ? unsafe : mine;
  const issued = kind === "issued";
  const plansLabel = issued ? "Just permitted" : "Plans filed";
  return (
    <>
      <TopBar title="Open jobs" />
      <Page>
        <section className="rounded-2xl bg-hat p-5 text-[#111]">
          <span className="rounded-md bg-[#111] px-2 py-0.5 text-xs font-extrabold uppercase text-hat">{view === "mine" ? "My leads" : city.name}</span>
          {view === "mine" ? <>
            <h2 className="display mt-3 text-[32px] leading-none">Leads you&apos;re working</h2>
            <p className="mt-2 text-[15px] font-medium">Every lead you saved or bid, from any city, with where you stand. A lead stays here after the city issues its permit.</p>
          </> : issued ? <>
            <h2 className="display mt-3 text-[32px] leading-none">Jobs that just got a permit</h2>
            <p className="mt-2 text-[15px] font-medium">{city.name} only publishes permits once they&apos;re issued, so these jobs have a general contractor. Subs for drywall, paint, roofing and concrete are often hired after the permit: pitch your trade to the GC. Updated every day.</p>
          </> : <>
            <h2 className="display mt-3 text-[32px] leading-none">Jobs that still need a contractor</h2>
            <p className="mt-2 text-[15px] font-medium">Permit applications filed with the city that have no permit issued yet. The permit names the contractor, so no permit usually means nobody has been hired. Updated every day.</p>
          </>}
        </section>

        {!can("openJobs") ? <ProGate feature="Open jobs" /> : (
          <>
            <Segmented label="Show" value={view} onChange={setView}
              options={[{ value: "plans" as View, label: plansLabel }, ...(city.unsafeFacades ? [{ value: "unsafe" as View, label: "Unsafe facades" }] : []), { value: "mine" as View, label: `My leads${tracked.length ? ` (${tracked.length})` : ""}` }]} />

            {view !== "mine" && <>
              <SelectField label="City" value={city.id} onChange={setCityId}
                options={LEAD_CITIES.map((c) => ({ value: c.id, label: `${c.name}, ${c.state}${c.kind === "issued" ? " (just permitted)" : ""}` }))} />
              <p className="-mt-2 text-xs text-subtle">Cities that publish permit applications before they&apos;re issued show jobs with no contractor yet. Chicago and Austin publish only issued permits, so they show new permits and their general contractor.</p>
            </>}

            {view === "mine" ? (
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="Status" value={mineFilter} onChange={setMineFilter}
                  options={[{ value: "open" as const, label: "Still open" }, { value: "all" as const, label: "All" }, ...LEAD_STATUSES]} />
                <TextField label="Search" value={q} onChange={setQ} placeholder="Street, note…" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {view === "plans" && (
                  <SelectField label="Trade" value={trade} onChange={setTrade}
                    options={[{ value: "all", label: "All trades" }, ...(Object.keys(TRADE_LABEL) as Trade[]).map((t) => ({ value: t, label: TRADE_LABEL[t] }))]} />
                )}
                {city.regionLabel && regions.length > 1 && (
                  <SelectField label={city.regionLabel} value={boro} onChange={setBoro}
                    options={[{ value: "all", label: "All" }, ...regions.map((b) => ({ value: b, label: b }))]} />
                )}
                {view === "plans" && hasCost && (
                  <SelectField label="Job size" value={minCost} onChange={setMinCost}
                    options={[25000, 50000, 100000, 250000, 1000000].map((v) => ({ value: v, label: `${dollars(v)}+` }))} />
                )}
                {view === "plans" && (
                  <SelectField label="Leads" value={listFilter} onChange={setListFilter}
                    options={[{ value: "all" as const, label: "All" }, { value: "new" as const, label: `New since last visit${baseline ? ` (${newCount})` : ""}` }, { value: "untracked" as const, label: "Not tracked yet" }, { value: "tracked" as const, label: "Tracked" }]} />
                )}
                <div className={((view === "plans" ? 2 + (hasCost ? 1 : 0) : 0) + (city.regionLabel && regions.length > 1 ? 1 : 0) + 1) % 2 ? "col-span-2" : ""}>
                  <TextField label="Search" value={q} onChange={setQ} placeholder={issued ? "Street, ZIP or contractor" : "Street, ZIP or area"} />
                </div>
              </div>
            )}

            {view !== "mine" && !data && !failed && <p className="text-center text-sm text-mute">Loading the city&apos;s filings…</p>}
            {view !== "mine" && failed && <p className="rounded-xl border border-line bg-surface p-4 text-sm text-mute">Couldn&apos;t load the job list for {city.name}. Check your connection and try again. If the city was just added, its first list arrives with the next daily update.</p>}

            {view !== "mine" && data && (
              <p className="text-sm text-mute" aria-live="polite">
                {view === "plans"
                  ? <><b className="text-fg">{jobs.length.toLocaleString()} {issued ? (jobs.length === 1 ? "permit" : "permits") : jobs.length === 1 ? "job" : "jobs"}</b>{total > 0 && <> worth <b className="text-fg">{dollars(total)}</b>{issued ? "" : " on their plans"}</>}, {issued ? "issued" : "filed"} in the last {data.days} days.</>
                  : <><b className="text-fg">{unsafe.length.toLocaleString()} buildings</b> whose latest facade inspection says unsafe. The owner must repair the facade.</>}
                {" "}Updated {longDate(data.updated.slice(0, 10))}.
                {view === "plans" && (firstVisit ? " New leads get a NEW badge from your next visit." : baseline ? ` ${newCount.toLocaleString()} new since your last visit.` : "")}
              </p>
            )}

            <ul className="flex flex-col gap-3">
              {view === "plans" && jobs.slice(0, shown).map((j) => {
                const t = tracker[leadKey(city.id, j.id)];
                const sz = size(j.cost, j.facts?.sqft);
                return (
                  <li key={j.id} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold">{isNewLead(j) && <span className="mr-1.5 rounded bg-hat px-1.5 py-0.5 align-[2px] text-[10px] font-extrabold uppercase text-[#111]">New</span>}{j.addr}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{[...new Set([j.area, j.region])].filter(Boolean).join(", ") || city.name} {j.zip}</div>
                      </div>
                      {sz && <div className="text-right">
                        <div className="display tnum text-[22px] leading-none">{sz.big}</div>
                        <div className="mt-1 text-[11px] text-subtle">{sz.small}</div>
                      </div>}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {j.trades.map((tr) => <Pill key={tr} tone={tr === trade ? "hat" : "neutral"}>{TRADE_LABEL[tr]}</Pill>)}
                      {j.unsafe && <Pill tone="hat">Unsafe facade report {longDate(j.unsafe)}</Pill>}
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-mute">{j.desc}</p>
                    {j.gc && <p className="mt-1.5 text-[13px]"><span className="text-subtle">General contractor:</span> <b>{j.gc}</b></p>}
                    <p className="mt-1.5 text-xs text-subtle">
                      {j.issued ? `Permit issued ${ago(j.issued)}` : j.status === "Approved" ? `Approved ${ago(j.approved || j.filed)} · no permit yet` : `${j.status} · filed ${ago(j.filed)} · no permit yet`} · {j.type}{j.bldg ? ` · ${j.bldg}` : ""}
                    </p>
                    <TrackRow tracked={t} status={statusOf(t)} jobName={t?.jobId ? myJobs.find((x) => x.id === t.jobId)?.name : undefined}
                      onStatus={(s) => setStatus(j, s)} onNote={(note) => trackerRepo.upsert(leadKey(city.id, j.id), city.id, snapOf(j, city), { note })} />
                    <div className="mt-3 flex gap-2">
                      <button type="button" className={`${linkBtn} border-hat/50`} onClick={() => onBid(j)}><Briefcase className="h-4 w-4" />Bid it</button>
                      {j.url && <a className={linkBtn} href={j.url} target="_blank" rel="noopener"><Building className="h-4 w-4" />{city.recordLabel}</a>}
                      <a className={linkBtn} href={mapLink(j.addr, place)} target="_blank" rel="noopener" aria-label={`Map of ${j.addr}`}><External className="h-4 w-4" />Map</a>
                    </div>
                  </li>
                );
              })}
              {view === "unsafe" && unsafe.slice(0, shown).map((u) => (
                <li key={u.bin} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="font-bold">{u.addr}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{u.region}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Pill tone="hat">Unsafe · filed {longDate(u.filed)}</Pill>
                    {u.wall && <Pill>{u.wall}</Pill>}
                    {u.planFiled ? <Pill>Repair plan filed</Pill> : <Pill tone="good">No repair plan filed yet</Pill>}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className={linkBtn} onClick={() => router.push(`/jobs/view/?id=${startJob(`${u.addr}, ${u.region}`, "", `Facade repairs (unsafe facade report filed ${longDate(u.filed)}).`)}`)}><Briefcase className="h-4 w-4" />Start a job</button>
                    <a className={linkBtn} href={u.url} target="_blank" rel="noopener"><Building className="h-4 w-4" />{city.recordLabel}</a>
                    <a className={linkBtn} href={mapLink(`${u.addr}, ${u.region}`, place)} target="_blank" rel="noopener" aria-label={`Map of ${u.addr}`}><External className="h-4 w-4" />Map</a>
                  </div>
                </li>
              ))}
              {view === "mine" && mine.slice(0, shown).map((t) => {
                const c = leadCity(t.city);
                const job = t.jobId ? myJobs.find((x) => x.id === t.jobId) : undefined;
                const sz = size(t.snap.cost, t.snap.sqft);
                const s = statusOf(t)!;
                return (
                  <li key={t.key} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold">{t.snap.addr}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{t.snap.place} · {c.name}</div>
                      </div>
                      {sz && <div className="text-right"><div className="display tnum text-[22px] leading-none">{sz.big}</div><div className="mt-1 text-[11px] text-subtle">{sz.small}</div></div>}
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-mute">{t.snap.desc}</p>
                    {t.snap.gc && <p className="mt-1.5 text-[13px]"><span className="text-subtle">General contractor:</span> <b>{t.snap.gc}</b></p>}
                    <p className="mt-1.5 text-xs text-subtle">{statusLabel(s)} since {longDate(t.at.slice(0, 10))}{t.snap.issued ? ` · permit issued ${longDate(t.snap.issued)}` : t.snap.filed ? ` · filed ${longDate(t.snap.filed)}` : ""}</p>
                    <TrackRow tracked={t} status={s} jobName={job?.name} onStatus={(v) => (v ? trackerRepo.upsert(t.key, t.city, t.snap, { status: v }) : trackerRepo.remove(t.key))}
                      onNote={(note) => trackerRepo.upsert(t.key, t.city, t.snap, { note })} />
                    <div className="mt-3 flex gap-2">
                      {job
                        ? <Link className={linkBtn} href={`/jobs/view/?id=${job.id}`}><Briefcase className="h-4 w-4" />Open job</Link>
                        : <button type="button" className={linkBtn} onClick={() => {
                          const id = t.key.slice(t.city.length + 1);
                          const asJob = { id, addr: t.snap.addr, zip: "", desc: t.snap.desc, trades: t.snap.trades as Trade[], facts: t.snap.facts, isNew: t.snap.isNew, cost: t.snap.cost } as OpenJob;
                          const calcs = calcsFor(asJob.trades);
                          if (calcs.length <= 1) bid(asJob, c, calcs[0] ?? null); else setBidding({ job: asJob, city: c });
                        }}><Briefcase className="h-4 w-4" />Bid it</button>}
                      {t.snap.url && <a className={linkBtn} href={t.snap.url} target="_blank" rel="noopener"><Building className="h-4 w-4" />{c.recordLabel}</a>}
                      <button type="button" className={`${linkBtn} max-w-14`} aria-label={`Stop tracking ${t.snap.addr}`} onClick={() => confirm(`Stop tracking ${t.snap.addr}? Its job (if any) stays in My Jobs.`) && trackerRepo.remove(t.key)}><Trash className="h-4 w-4" /></button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {list.length > shown && <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>Show more ({(list.length - shown).toLocaleString()} left)</Button>}
            {view === "mine" && mine.length === 0 && <p className="text-center text-sm text-mute">{tracked.length ? "No leads with that status." : "No leads yet. Set a status on any lead, or tap Bid it, and it shows up here."}</p>}
            {view !== "mine" && data && list.length === 0 && <p className="text-center text-sm text-mute">Nothing matches. Try a lower job size, another trade or a wider area.</p>}

            <p className="flex gap-2.5 text-xs leading-relaxed text-subtle">
              <Info className="mt-px h-4 w-4 shrink-0" />
              <span>From public records: {view === "mine" ? "the cities' open data" : data?.source ?? `${city.name} open data`}. {issued ? "A permit names the general contractor; the subs on the job may already be lined up." : "No permit doesn't guarantee nobody is hired, and the dollar figure is the design team's estimate on the plan, not a bid."} The city record shows the owner; reach out yourself and respect do-not-contact requests. Leads you track and jobs you start here are saved only on this device. <Link href="/privacy" className="underline">Privacy</Link></span>
            </p>
          </>
        )}
        <Footer />
      </Page>
      <TabBar />

      <Modal open={Boolean(bidding)} onClose={() => setBidding(null)} title="What are you bidding?">
        {bidding && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-mute">{bidding.job.addr}. Pick your trade: we start a job for this lead and open the calculator with any sizes the plan gives.</p>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {calcsFor(bidding.job.trades).map((c) => {
                const Icon = CALC_ICONS[c];
                return (
                  <li key={c}>
                    <button type="button" onClick={() => bid(bidding.job, bidding.city, c)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left active:bg-surface-2">
                      <Icon className="h-5 w-5 text-subtle" /><span className="flex-1 font-medium">{CALC_LABEL[c]}</span><ChevronRight className="h-4 w-4 text-subtle" />
                    </button>
                  </li>
                );
              })}
              <li>
                <button type="button" onClick={() => bid(bidding.job, bidding.city, null)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left active:bg-surface-2">
                  <Briefcase className="h-5 w-5 text-subtle" /><span className="flex-1 font-medium">Just start the job</span><ChevronRight className="h-4 w-4 text-subtle" />
                </button>
              </li>
            </ul>
          </div>
        )}
      </Modal>
    </>
  );
}

/** Where you stand with a lead, and a private note. */
function TrackRow({ tracked, status, jobName, onStatus, onNote }: {
  tracked?: TrackedLead; status?: LeadStatus; jobName?: string; onStatus: (s: LeadStatus | "") => void; onNote: (note: string) => void;
}) {
  const [note, setNote] = useState(tracked?.note ?? "");
  const selId = useId();
  useEffect(() => setNote(tracked?.note ?? ""), [tracked?.note]);
  return (
    <div className="mt-3 rounded-xl bg-ink p-2.5">
      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold text-subtle" htmlFor={selId}>Status</label>
        <select id={selId} value={status ?? ""} onChange={(e) => onStatus(e.target.value as LeadStatus | "")}
          className={`h-9 flex-1 rounded-lg border border-line bg-surface px-2 text-sm font-semibold ${status ? "text-fg" : "text-subtle"}`}>
          <option value="">Not tracked</option>
          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      {tracked && status !== tracked.status && <p className="mt-1.5 text-[11px] text-subtle">Set from the job&apos;s quote status{jobName ? ` (${jobName})` : ""}.</p>}
      {tracked && (
        <input value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (tracked.note ?? "") && onNote(note)}
          placeholder="Note: who you talked to, next step…" aria-label="Note"
          className="mt-2 h-9 w-full rounded-lg border border-line bg-surface px-2 text-sm placeholder:text-subtle" />
      )}
    </div>
  );
}
