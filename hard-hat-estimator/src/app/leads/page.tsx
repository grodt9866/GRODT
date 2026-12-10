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
  id: string; filing: string; addr: string; boro: string; zip: string; area: string; bin: string; link?: string; cost: number;
  type: string; status: string; filed: string; approved: string; desc: string; bldg: string; trades: Trade[]; unsafe?: string;
}
interface UnsafeFacade { bin: string; addr: string; boro: string; filed: string; wall: string; planFiled?: boolean }
interface LeadData {
  updated: string; city?: string; state?: string; areaLabel?: string; source: string; minCost: number; days: number; jobs: OpenJob[]; unsafe?: UnsafeFacade[];
}
/** One row of leads-cities.json: a city whose open data loaded with jobs in it. */
interface City { slug: string; name: string; file: string; jobs: number; updated: string }

const TRADE_LABEL: Record<Trade, string> = { drywall: "Drywall & interiors", paint: "Paint", concrete: "Concrete", roofing: "Roofing", facade: "Facade & masonry" };
/** Used only if the city list can't be loaded: the NYC file has always shipped with the app. */
const FALLBACK: City[] = [{ slug: "nyc", name: "New York City", file: "nyc-leads.json", jobs: 0, updated: "" }];
const STATE: Record<string, string> = { nyc: "NY", la: "CA", sf: "CA", seattle: "WA" };
const PAGE = 25;

const daysAgo = (d: string) => Math.max(0, Math.round((Date.now() - Date.parse(d + "T12:00:00")) / 86400000));
const ago = (d: string) => { const n = daysAgo(d); return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };
const longDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
/** The city's public building record (owner, filings, violations) by building ID. */
const cityRecord = (bin: string) => `https://a810-bisweb.nyc.gov/bisweb/PropertyProfileOverviewServlet?bin=${encodeURIComponent(bin)}`;
const mapLink = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
const linkBtn = "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line";

export default function LeadsPage() {
  const router = useRouter();
  const { can } = usePlan();
  const [cities, setCities] = useState<City[] | null>(null);
  const [city, setCity] = useStored<string>("leads-city", "nyc");
  const [data, setData] = useState<LeadData | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useStored<"plans" | "unsafe">("leads-view", "plans");
  const [trade, setTrade] = useStored<Trade | "all">("leads-trade", "all");
  const [boro, setBoro] = useStored<string>("leads-boro", "all");
  const [minCost, setMinCost] = useStored<number>("leads-min", 50000);
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/leads-cities.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list: City[]) => setCities(Array.isArray(list) && list.length ? list : FALLBACK))
      .catch(() => setCities(FALLBACK));
  }, []);
  // A saved city that has no data any more falls back to the first one listed.
  const current = cities?.find((c) => c.slug === city) ?? cities?.[0];
  useEffect(() => {
    if (!current) return;
    setData(null); setFailed(false);
    let live = true;
    fetch(`${BASE_PATH}/data/${current.file}`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: LeadData) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [current]);
  useEffect(() => setShown(PAGE), [view, trade, boro, minCost, q, city]);

  const slug = current?.slug ?? "nyc";
  const cityName = data?.city ?? current?.name ?? "New York City";
  const state = data?.state ?? STATE[slug] ?? "";
  const areaLabel = data?.areaLabel ?? (slug === "nyc" ? "Borough" : "");
  const hasUnsafe = !!data?.unsafe?.length;
  const tab = hasUnsafe ? view : "plans";
  const areas = useMemo(() => [...new Set((data?.jobs ?? []).map((j) => j.boro).filter(Boolean))].sort(), [data]);
  const showAreas = !!areaLabel && areas.length > 1;
  // A borough saved from another city doesn't apply here.
  const area = showAreas && areas.includes(boro) ? boro : "all";
  const where = (addr: string, area: string, zip = "") => [addr, slug === "nyc" ? area : cityName, `${state}${zip ? " " + zip : ""}`.trim()].filter(Boolean).join(", ");
  const recordFor = (j: { link?: string; bin: string }) => j.link || (j.bin ? cityRecord(j.bin) : "");
  const pickCity = (slugNext: string) => { setCity(slugNext); setBoro("all"); };

  const needle = q.trim().toLowerCase();
  const match = (s: string) => !needle || s.toLowerCase().includes(needle);
  const jobs = useMemo(() => (data?.jobs ?? []).filter((j) =>
    (trade === "all" || j.trades.includes(trade)) && (area === "all" || j.boro === area) && j.cost >= minCost
    && match(`${j.addr} ${j.area} ${j.boro} ${j.zip} ${j.desc}`)), [data, trade, area, minCost, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const unsafe = useMemo(() => (data?.unsafe ?? []).filter((u) =>
    (area === "all" || u.boro === area) && match(`${u.addr} ${u.wall}`)), [data, area, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = useMemo(() => jobs.reduce((a, j) => a + j.cost, 0), [jobs]);

  const startJob = (addr: string, boroName: string, zip: string, scope: string) => {
    const job = jobsRepo.create({ name: addr, client: "", address: where(addr, boroName, zip) });
    jobsRepo.save({ ...job, scope });
    router.push(`/jobs/view?id=${job.id}`);
  };

  const list = tab === "plans" ? jobs : unsafe;
  return (
    <>
      <TopBar title="Open jobs" />
      <Page>
        <section className="rounded-2xl bg-hat p-5 text-[#111]">
          <span className="rounded-md bg-[#111] px-2 py-0.5 text-xs font-extrabold uppercase text-hat">{cityName}</span>
          <h2 className="display mt-3 text-[32px] leading-none">Jobs that still need a contractor</h2>
          <p className="mt-2 text-[15px] font-medium">Building plans filed with the city that have no permit yet. The permit names the contractor, so no permit usually means nobody has been hired. Updated every day.</p>
        </section>

        {!can("openJobs") ? <ProGate feature="Open jobs" /> : (
          <>
            {cities && cities.length > 1 && (
              <SelectField label="City" value={slug} onChange={pickCity}
                options={cities.map((c) => ({ value: c.slug, label: c.name }))} />
            )}
            {hasUnsafe && (
              <Segmented label="Show" value={view} onChange={setView}
                options={[{ value: "plans", label: "Plans filed" }, { value: "unsafe", label: "Unsafe facades" }]} />
            )}
            <div className="grid grid-cols-2 gap-3">
              {tab === "plans" && (
                <SelectField label="Trade" value={trade} onChange={setTrade}
                  options={[{ value: "all", label: "All trades" }, ...(Object.keys(TRADE_LABEL) as Trade[]).map((t) => ({ value: t, label: TRADE_LABEL[t] }))]} />
              )}
              {showAreas && (
                <SelectField label={areaLabel} value={area} onChange={setBoro}
                  options={[{ value: "all", label: `All ${areaLabel === "Borough" ? "boroughs" : areaLabel === "Community" ? "communities" : areaLabel.toLowerCase() + "s"}` }, ...areas.map((b) => ({ value: b, label: b }))]} />
              )}
              {tab === "plans" && (
                <SelectField label="Job size" value={minCost} onChange={setMinCost}
                  options={[25000, 50000, 100000, 250000, 1000000].map((v) => ({ value: v, label: `${money(v).replace(/\.00$/, "")}+` }))} />
              )}
              <div className={((tab === "plans" ? 2 : 0) + (showAreas ? 1 : 0)) % 2 === 0 ? "col-span-2" : ""}>
                <TextField label="Search" value={q} onChange={setQ} placeholder="Street, ZIP or area" />
              </div>
            </div>

            {!data && !failed && <p className="text-center text-sm text-mute">Loading {cityName}&apos;s filings…</p>}
            {failed && <p className="rounded-xl border border-line bg-surface p-4 text-sm text-mute">Couldn&apos;t load the job list. Check your connection and try again.</p>}

            {data && (
              <p className="text-sm text-mute" aria-live="polite">
                {tab === "plans"
                  ? <><b className="text-fg">{jobs.length.toLocaleString()} {jobs.length === 1 ? "job" : "jobs"}</b> worth <b className="text-fg">{money(total).replace(/\.\d\d$/, "")}</b> on their plans, filed in the last {data.days} days.</>
                  : <><b className="text-fg">{unsafe.length.toLocaleString()} {unsafe.length === 1 ? "building" : "buildings"}</b> whose latest facade inspection says unsafe. The owner must repair the facade.</>}
                {" "}Updated {longDate(data.updated.slice(0, 10))}.
              </p>
            )}

            <ul className="flex flex-col gap-3">
              {tab === "plans" && jobs.slice(0, shown).map((j) => (
                <li key={j.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold">{j.addr}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{[j.area, j.boro].filter(Boolean).join(", ")} {j.zip}</div>
                    </div>
                    <div className="text-right">
                      <div className="display tnum text-[22px] leading-none">{money(j.cost).replace(/\.00$/, "")}</div>
                      <div className="mt-1 text-[11px] text-subtle">on the plan</div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {j.trades.map((t) => <Pill key={t} tone={t === trade ? "hat" : "neutral"}>{TRADE_LABEL[t]}</Pill>)}
                    {j.unsafe && <Pill tone="hat">Unsafe facade report {longDate(j.unsafe)}</Pill>}
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-mute">{j.desc}</p>
                  <p className="mt-1.5 text-xs text-subtle">
                    {j.status === "Approved" && j.approved ? `Approved ${ago(j.approved)}` : `${j.status} · filed ${ago(j.filed)}`} · no permit yet · {j.type}{j.bldg && j.bldg !== "Other" ? ` · ${j.bldg}` : ""}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className={linkBtn} onClick={() => startJob(j.addr, j.boro, j.zip, j.desc)}><Plus className="h-4 w-4" />Start a job</button>
                    {recordFor(j) && <a className={linkBtn} href={recordFor(j)} target="_blank" rel="noopener"><Building className="h-4 w-4" />City record</a>}
                    <a className={linkBtn} href={mapLink(where(j.addr, j.boro, j.zip))} target="_blank" rel="noopener" aria-label={`Map of ${j.addr}`}><External className="h-4 w-4" />Map</a>
                  </div>
                </li>
              ))}
              {tab === "unsafe" && unsafe.slice(0, shown).map((u) => (
                <li key={u.bin} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="font-bold">{u.addr}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{u.boro}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Pill tone="hat">Unsafe · filed {longDate(u.filed)}</Pill>
                    {u.wall && <Pill>{u.wall}</Pill>}
                    {u.planFiled ? <Pill>Repair plan filed</Pill> : <Pill tone="good">No repair plan filed yet</Pill>}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className={linkBtn} onClick={() => startJob(u.addr, u.boro, "", `Facade repairs (unsafe facade report filed ${longDate(u.filed)}).`)}><Plus className="h-4 w-4" />Start a job</button>
                    <a className={linkBtn} href={cityRecord(u.bin)} target="_blank" rel="noopener"><Building className="h-4 w-4" />City record</a>
                    <a className={linkBtn} href={mapLink(where(u.addr, u.boro))} target="_blank" rel="noopener" aria-label={`Map of ${u.addr}`}><External className="h-4 w-4" />Map</a>
                  </div>
                </li>
              ))}
            </ul>
            {data && list.length > shown && <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>Show more ({(list.length - shown).toLocaleString()} left)</Button>}
            {data && list.length === 0 && <p className="text-center text-sm text-mute">Nothing matches. Try a lower job size{areaLabel ? ` or another ${areaLabel.toLowerCase()}` : ""}.</p>}

            <p className="flex gap-2.5 text-xs leading-relaxed text-subtle">
              <Info className="mt-px h-4 w-4 shrink-0" />
              <span>From public records: {data?.source ?? "city open data"}. No permit doesn&apos;t guarantee nobody is hired, and the dollar figure is the applicant&apos;s estimate on the plan, not a bid. The city record shows the filing details; reach out yourself and respect do-not-contact requests. Jobs you start here are saved only on this device. <Link href="/privacy" className="underline">Privacy</Link></span>
            </p>
          </>
        )}
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
