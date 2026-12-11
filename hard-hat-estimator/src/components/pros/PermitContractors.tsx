"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BASE_PATH } from "@/lib/brand";
import { useStored, writeJSON } from "@/lib/storage";
import { lookupLink, permitContractors, type PermitJob } from "@/lib/subs";
import { SelectField } from "@/components/ui";
import { Building, ChevronRight, External, Info, Search } from "@/components/icons";

interface CityInfo { name: string; state: string; permitted: number }
const SHOW = 8;
const shortDate = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** The cities whose name matches what was typed ("Austin", "austin, tx"). */
function cityFor(index: Record<string, CityInfo>, where: string): string | undefined {
  const [c, st] = where.toLowerCase().split(",").map((s) => s.trim());
  if (!c || /^\d/.test(c)) return;
  return Object.keys(index).find((id) => {
    const n = index[id].name.toLowerCase().replace(/ city$/, "");
    return (n === c || n === c.replace(/ city$/, "")) && (!st || st.length !== 2 || index[id].state.toLowerCase() === st);
  });
}

/**
 * Companies named on building permits the city just issued (public open data).
 * Not listings: nobody signed up, nothing is vetted. Useful to subs looking for
 * GCs to work under, and to anyone checking who's busy in town.
 */
export default function PermitContractors({ where }: { where: string }) {
  const [index, setIndex] = useState<Record<string, CityInfo> | null>(null);
  const [pick, setPick] = useStored<string>("pros-permit-city", "");
  const [jobs, setJobs] = useState<PermitJob[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/leads/index.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((all: Record<string, CityInfo>) => setIndex(Object.fromEntries(Object.entries(all).filter(([, c]) => c.permitted > 0))))
      .catch(() => setFailed(true));
  }, []);
  const ids = useMemo(() => Object.keys(index ?? {}).sort((a, b) => index![a].name.localeCompare(index![b].name)), [index]);
  const typed = index ? cityFor(index, where) : undefined;
  const id = typed ?? (ids.includes(pick) ? pick : ids[0]) ?? "";
  const city = index?.[id];

  useEffect(() => {
    if (!id) return;
    let live = true;
    setJobs(null); setMore(false);
    fetch(`${BASE_PATH}/data/leads/${id}.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { jobs: (PermitJob & { kind?: string })[] }) => live && setJobs(d.jobs.filter((j) => j.kind === "permitted")))
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [id]);

  const list = useMemo(() => permitContractors(jobs ?? []), [jobs]);
  if (failed && !index) return null;
  const seePermits = () => { writeJSON("leads-city", id); writeJSON("leads-kind", "permitted"); };

  return (
    <section className="rounded-2xl border border-line bg-surface">
      <div className="p-4 pb-3">
        <div className="flex items-center gap-2"><Building className="h-5 w-5 text-hat-ink" /><h3 className="font-bold">Who&apos;s pulling permits in town</h3></div>
        <p className="mt-1 text-sm text-mute">Contractors named on building permits the city just issued. Subs: these builders have work starting now.</p>
        {index && ids.length > 0 && (
          <div className="mt-3">
            <SelectField label="City" value={id} onChange={(v) => setPick(String(v))}
              options={ids.map((c) => ({ value: c, label: `${index[c].name}, ${index[c].state}` }))} />
          </div>
        )}
      </div>
      {!jobs && !failed && <p className="px-4 pb-4 text-sm text-mute">Loading permits…</p>}
      {jobs && list.length === 0 && (
        <p className="flex gap-2 px-4 pb-4 text-sm text-mute"><Info className="mt-0.5 h-4 w-4 shrink-0" />{city?.name}&apos;s permit data doesn&apos;t name the contractor. Try another city.</p>
      )}
      {list.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {list.slice(0, more ? 40 : SHOW).map((c) => (
            <li key={c.name} className="flex items-start gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold leading-snug">{c.name}</div>
                <div className="text-xs text-subtle">
                  {c.permits} permit{c.permits === 1 ? "" : "s"}{c.value > 0 ? ` · $${Math.round(c.value).toLocaleString("en-US")}` : ""} · latest {shortDate(c.last)}
                  {c.regions.length > 0 ? ` · ${c.regions.slice(0, 2).join(", ")}` : ""}
                </div>
                {c.latest && <div className="mt-0.5 line-clamp-1 text-xs text-mute">{c.latest}</div>}
              </div>
              <a href={lookupLink(c.name, city?.name ?? "", city?.state ?? "")} target="_blank" rel="noopener nofollow"
                aria-label={`Look up ${c.name}`} className="flex h-10 shrink-0 items-center gap-1 rounded-xl border border-line bg-surface-2 px-3 text-sm font-semibold active:bg-line">
                <Search className="h-4 w-4" />Look up<External className="h-3.5 w-3.5 text-subtle" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {list.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 text-sm">
          {list.length > SHOW && !more && <button className="font-semibold text-hat-ink underline underline-offset-2" onClick={() => setMore(true)}>Show {Math.min(list.length, 40) - SHOW} more</button>}
          <Link href="/leads" onClick={seePermits} className="inline-flex items-center gap-1 font-semibold text-hat-ink">See their permits<ChevronRight className="h-4 w-4" /></Link>
        </div>
      )}
      <p className="px-4 pb-4 text-xs text-subtle">From the city&apos;s public permit records. These companies didn&apos;t sign up and aren&apos;t vetted or endorsed.</p>
    </section>
  );
}
