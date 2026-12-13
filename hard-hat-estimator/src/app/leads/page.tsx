"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BASE_PATH } from "@/lib/brand";
import { jobsRepo } from "@/lib/jobs";
import { usePlan } from "@/lib/pro";
import { useStored } from "@/lib/storage";
import { Button, Footer, Page, Pill, Segmented, SelectField, TabBar, TextField, TopBar, money } from "@/components/ui";
import { Building, External, Info, Pin, Plus } from "@/components/icons";
import ProGate from "@/components/ProGate";

type Trade = "roofing" | "facade" | "drywall" | "paint" | "concrete";
interface OpenJob {
  id: string; addr: string; region: string; zip: string; area: string; cost: number; url?: string;
  type: string; status: string; filed: string; approved: string; desc: string; bldg: string; trades: Trade[]; unsafe?: string;
  /** "permitted": the permit was issued (a contractor is hired); otherwise still waiting on a permit. */
  kind?: "open" | "permitted"; issued?: string; contractor?: string;
}
/** One entry of data/leads/index.json: the cities the daily fetch could read. */
interface CityInfo { name: string; state: string; regionLabel: string | null; unsafe: boolean; jobs: number; open: number; permitted: number; pullers?: number }
/** A contractor company and the permits it pulled in the window. */
interface Puller { name: string; permits: number; value: number; last: string; types: string[] }
interface UnsafeFacade { bin: string; addr: string; region: string; url: string; filed: string; wall: string; planFiled?: boolean }
interface LeadData { updated: string; source: string; minCost: number; days: number; jobs: OpenJob[]; unsafe?: UnsafeFacade[]; pullers?: Puller[]; pullDays?: number }

const TRADE_LABEL: Record<Trade, string> = { drywall: "Drywall & interiors", paint: "Paint", concrete: "Concrete", roofing: "Roofing", facade: "Facade & masonry" };
const PAGE = 25;
type View = "open" | "permitted" | "pullers" | "unsafe";
/** Colorado first (the app's home market), then everywhere else by name. */
const HOME_STATE = "CO";

const daysAgo = (d: string) => Math.max(0, Math.round((Date.now() - Date.parse(d + "T12:00:00")) / 86400000));
const ago = (d: string) => { const n = daysAgo(d); return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };
const longDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const mapLink = (addr: string, place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${addr}, ${place}`)}`;
const linkBtn = "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line";

export default function LeadsPage() {
  const router = useRouter();
  const { can } = usePlan();
  const [index, setIndex] = useState<Record<string, CityInfo> | null>(null);
  const [cityId, setCityId] = useStored<string>("leads-city", "denver");
  const cityIds = useMemo(() => Object.keys(index ?? {}).filter((id) => index![id].jobs > 0 || (index![id].pullers ?? 0) > 0)
    .sort((a, b) => Number(index![b].state === HOME_STATE) - Number(index![a].state === HOME_STATE) || index![a].name.localeCompare(index![b].name)), [index]);
  const id = index ? (cityIds.includes(cityId) ? cityId : cityIds.includes("denver") ? "denver" : cityIds[0]) : "";
  const city: CityInfo & { id: string } = { id, name: "", state: "", regionLabel: null, unsafe: false, jobs: 0, open: 0, permitted: 0, pullers: 0, ...index?.[id] };
  const [data, setData] = useState<LeadData | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewPick, setView] = useStored<View>("leads-kind", "open");
  const views: { value: View; label: string }[] = [
    ...(city.open ? [{ value: "open" as View, label: "No contractor yet" }] : []),
    ...(city.permitted ? [{ value: "permitted" as View, label: "Just permitted" }] : []),
    ...(city.pullers ? [{ value: "pullers" as View, label: "Who's pulling" }] : []),
    ...(city.unsafe ? [{ value: "unsafe" as View, label: "Unsafe facades" }] : []),
  ];
  const view: View = views.some((v) => v.value === viewPick) ? viewPick : views[0]?.value ?? "open";
  const [trade, setTrade] = useStored<Trade | "all">("leads-trade", "all");
  const [regionPick, setBoro] = useStored<string>("leads-region", "all");
  const [minCost, setMinCost] = useStored<number>("leads-min", 50000);
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/leads/index.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setIndex)
      .catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    if (!city.id) return;
    let live = true;
    setData(null); setFailed(false);
    fetch(`${BASE_PATH}/data/leads/${city.id}.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [city.id]);
  const regions = useMemo(() => [...new Set((data?.jobs ?? []).map((j) => j.region).filter(Boolean))].sort(), [data]);
  const boro = regions.includes(regionPick) ? regionPick : "all";
  useEffect(() => setShown(PAGE), [city.id, view, trade, boro, minCost, q]);
  useEffect(() => setQ(""), [city.id]);

  const needle = q.trim().toLowerCase();
  const match = (s: string) => !needle || s.toLowerCase().includes(needle);
  const jobs = useMemo(() => (data?.jobs ?? []).filter((j) =>
    (j.kind === "permitted") === (view === "permitted") && (trade === "all" || j.trades.includes(trade)) && (boro === "all" || j.region === boro) && j.cost >= minCost
    && match(`${j.addr} ${j.area} ${j.zip} ${j.desc} ${j.contractor ?? ""}`)), [data, view, trade, boro, minCost, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const unsafe = useMemo(() => (data?.unsafe ?? []).filter((u) =>
    (boro === "all" || u.region === boro) && match(`${u.addr} ${u.wall}`)), [data, boro, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = useMemo(() => jobs.reduce((a, j) => a + j.cost, 0), [jobs]);
  const pullers = useMemo(() => (data?.pullers ?? []).filter((p) => match(`${p.name} ${p.types.join(" ")}`)), [data, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const jobsBy = useMemo(() => {
    const m = new Map<string, number>();
    for (const j of data?.jobs ?? []) if (j.contractor) m.set(j.contractor.toLowerCase(), (m.get(j.contractor.toLowerCase()) ?? 0) + 1);
    return m;
  }, [data]);

  const county = / County$/.test(city.name);
  // County feeds name the town in the region field; city feeds use the city's own name.
  const placeOf = (region?: string) => `${county && region ? region : city.name === "New York City" ? "New York" : city.name}, ${city.state}`;
  const place = placeOf();
  const startJob = (addr: string, zip: string, scope: string, region?: string) => {
    const job = jobsRepo.create({ name: addr, client: "", address: `${addr}, ${placeOf(region)}${zip ? " " + zip : ""}` });
    jobsRepo.save({ ...job, scope });
    router.push(`/jobs/view?id=${job.id}`);
  };

  const list: unknown[] = view === "unsafe" ? unsafe : view === "pullers" ? pullers : jobs;
  const plans = view === "open" || view === "permitted";
  const showRegion = view !== "pullers" && Boolean(city.regionLabel) && regions.length > 1;
  return (
    <>
      <TopBar title="Open jobs" />
      <Page>
        <section className="rounded-2xl bg-hat p-5 text-[#111]">
          <span className="rounded-md bg-[#111] px-2 py-0.5 text-xs font-extrabold uppercase text-hat">{city.name ? `${city.name}, ${city.state}` : "Open jobs"}</span>
          {view === "pullers" ? <>
            <h2 className="display mt-3 text-[32px] leading-none">Who&apos;s pulling permits in {city.name || "town"}</h2>
            <p className="mt-2 text-[15px] font-medium">The contractors filing the most permits lately: your competition, and the builders who need subs and suppliers. Updated every day.</p>
          </> : view === "permitted" ? <>
            <h2 className="display mt-3 text-[32px] leading-none">Jobs that just got a permit</h2>
            <p className="mt-2 text-[15px] font-medium">Work the city just approved. A builder is lined up, so this is the time for subs and suppliers to reach out. Updated every day.</p>
          </> : <>
            <h2 className="display mt-3 text-[32px] leading-none">Jobs that still need a contractor</h2>
            <p className="mt-2 text-[15px] font-medium">Permit applications filed with the city that have no permit issued yet. The permit names the contractor, so no permit usually means nobody has been hired. Updated every day.</p>
          </>}
        </section>

        {!can("openJobs") ? <ProGate feature="Open jobs" /> : (
          <>
            {index && (
              <>
                <SelectField label="City or county" value={city.id} onChange={setCityId}
                  options={cityIds.map((c) => ({ value: c, label: `${index[c].name}, ${index[c].state}` }))} />
                <p className="-mt-2 text-xs text-subtle">Colorado first. All {cityIds.length} US cities and counties whose open data lists building permits with an address, a dollar value and the work. More as cities open their data.</p>
              </>
            )}
            {views.length > 1 && <Segmented label="Show" value={view} onChange={setView} options={views} />}
            <div className="grid grid-cols-2 gap-3">
              {plans && (
                <SelectField label="Trade" value={trade} onChange={setTrade}
                  options={[{ value: "all", label: "All trades" }, ...(Object.keys(TRADE_LABEL) as Trade[]).map((t) => ({ value: t, label: TRADE_LABEL[t] }))]} />
              )}
              {showRegion && (
                <SelectField label={city.regionLabel ?? ""} value={boro} onChange={setBoro}
                  options={[{ value: "all", label: "All" }, ...regions.map((b) => ({ value: b, label: b }))]} />
              )}
              {plans && (
                <SelectField label="Job size" value={minCost} onChange={setMinCost}
                  options={[25000, 50000, 100000, 250000, 1000000].map((v) => ({ value: v, label: `${money(v).replace(/\.00$/, "")}+` }))} />
              )}
              <div className={((plans ? 2 : 0) + (showRegion ? 1 : 0) + 1) % 2 ? "col-span-2" : ""}>
                <TextField label="Search" value={q} onChange={setQ} placeholder={view === "pullers" ? "Company or kind of work" : "Street, ZIP or area"} />
              </div>
            </div>

            {!data && !failed && <p className="text-center text-sm text-mute">Loading the city&apos;s permits…</p>}
            {failed && <p className="rounded-xl border border-line bg-surface p-4 text-sm text-mute">Couldn&apos;t load the job list. Check your connection and try again.</p>}

            {data && (
              <p className="text-sm text-mute" aria-live="polite">
                {view === "pullers"
                  ? <><b className="text-fg">{pullers.length.toLocaleString()} companies</b> with the most permits in the last {data.pullDays ?? 90} days{pullers.length === (data.pullers ?? []).length && pullers.length >= 60 ? " (top 60)" : ""}.</>
                  : plans
                  ? <><b className="text-fg">{jobs.length.toLocaleString()} jobs</b> worth <b className="text-fg">{money(total).replace(/\.\d\d$/, "")}</b> on their permits, {view === "permitted" ? "applied for" : "filed"} in the last {data.days} days.</>
                  : <><b className="text-fg">{unsafe.length.toLocaleString()} buildings</b> whose latest facade inspection says unsafe. The owner must repair the facade.</>}
                {" "}Updated {longDate(data.updated.slice(0, 10))}.
              </p>
            )}

            <ul className="flex flex-col gap-3">
              {plans && jobs.slice(0, shown).map((j) => (
                <li key={j.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold">{j.addr}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{[...new Set([j.area, j.region])].filter(Boolean).join(", ") || city.name} {j.zip}</div>
                    </div>
                    <div className="text-right">
                      <div className="display tnum text-[22px] leading-none">{money(j.cost).replace(/\.00$/, "")}</div>
                      <div className="mt-1 text-[11px] text-subtle">{j.kind === "permitted" ? "on the permit" : "on the plan"}</div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {j.trades.map((t) => <Pill key={t} tone={t === trade ? "hat" : "neutral"}>{TRADE_LABEL[t]}</Pill>)}
                    {j.unsafe && <Pill tone="hat">Unsafe facade report {longDate(j.unsafe)}</Pill>}
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-mute">{j.desc}</p>
                  {j.contractor && <p className="mt-1.5 text-[13px]"><span className="text-subtle">Contractor:</span> <b>{j.contractor}</b></p>}
                  <p className="mt-1.5 text-xs text-subtle">
                    {j.kind === "permitted" ? `Permit issued ${ago(j.issued || j.filed)}`
                      : j.status === "Approved" ? `Approved ${ago(j.approved || j.filed)} · no permit yet` : `${j.status} · filed ${ago(j.filed)} · no permit yet`}
                    {j.type ? ` · ${j.type}` : ""}{j.bldg ? ` · ${j.bldg}` : ""}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className={linkBtn} onClick={() => startJob(j.addr, j.zip, j.desc, j.region)}><Plus className="h-4 w-4" />Start a job</button>
                    {j.url && <a className={linkBtn} href={j.url} target="_blank" rel="noopener"><Building className="h-4 w-4" />City record</a>}
                    <a className={linkBtn} href={mapLink(j.addr, placeOf(j.region))} target="_blank" rel="noopener" aria-label={`Map of ${j.addr}`}><External className="h-4 w-4" />Map</a>
                  </div>
                </li>
              ))}
              {view === "pullers" && pullers.slice(0, shown).map((p) => {
                const rank = (data?.pullers ?? []).indexOf(p) + 1;
                const theirJobs = jobsBy.get(p.name.toLowerCase()) ?? 0;
                return (
                  <li key={p.name} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className={`display tnum grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[17px] ${rank <= 3 ? "bg-hat text-[#111]" : "bg-surface-2 text-mute"}`}>{rank}</span>
                        <div className="min-w-0">
                          <div className="font-bold">{p.name}</div>
                          <div className="mt-0.5 text-[13px] text-mute">Last permit {ago(p.last)}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="display tnum text-[22px] leading-none">{p.permits}</div>
                        <div className="mt-1 text-[11px] text-subtle">permits</div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.value > 0 && <Pill tone="hat">{money(p.value).replace(/\.\d\d$/, "")} of work</Pill>}
                      {p.types.map((t) => <Pill key={t}>{t}</Pill>)}
                    </div>
                    <div className="mt-3 flex gap-2">
                      {theirJobs > 0 && <button type="button" className={linkBtn} onClick={() => { setView("permitted"); setQ(p.name); setMinCost(25000); setTrade("all"); setBoro("all"); }}><Building className="h-4 w-4" />Their jobs ({theirJobs})</button>}
                      <a className={linkBtn} href={`https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${city.name} ${city.state}`)}`} target="_blank" rel="noopener" aria-label={`Look up ${p.name}`}><External className="h-4 w-4" />Look them up</a>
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
                    <button type="button" className={linkBtn} onClick={() => startJob(`${u.addr}, ${u.region}`, "", `Facade repairs (unsafe facade report filed ${longDate(u.filed)}).`)}><Plus className="h-4 w-4" />Start a job</button>
                    <a className={linkBtn} href={u.url} target="_blank" rel="noopener"><Building className="h-4 w-4" />City record</a>
                    <a className={linkBtn} href={mapLink(`${u.addr}, ${u.region}`, place)} target="_blank" rel="noopener" aria-label={`Map of ${u.addr}`}><External className="h-4 w-4" />Map</a>
                  </div>
                </li>
              ))}
            </ul>
            {data && list.length > shown && <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>Show more ({(list.length - shown).toLocaleString()} left)</Button>}
            {data && list.length === 0 && <p className="text-center text-sm text-mute">{view === "pullers" ? "No company matches that search." : "Nothing matches. Try a lower job size, another trade or a wider area."}</p>}

            <p className="flex gap-2.5 text-xs leading-relaxed text-subtle">
              <Info className="mt-px h-4 w-4 shrink-0" />
              <span>From public records: {data?.source ?? `${city.name} open data`}. No permit doesn&apos;t guarantee nobody is hired, and the dollar figure is the design team&apos;s estimate on the plan, not a bid. The city record shows the owner; reach out yourself and respect do-not-contact requests. Jobs you start here are saved only on this device. <Link href="/privacy" className="underline">Privacy</Link></span>
            </p>
          </>
        )}
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
