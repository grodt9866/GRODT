"use client";
import { useEffect, useMemo, useState } from "react";
import { BASE_PATH } from "@/lib/brand";
import { useStored } from "@/lib/storage";
import { Button, Pill, SelectField, TextField } from "@/components/ui";
import { Globe, Info, Phone, Pin, Users } from "@/components/icons";

/** One company from data/subs/co.json (public contractor-license records). */
export interface SubCompany {
  name: string; specialties: string[]; phone: string; street: string; city: string; state: string; zip: string;
  licenses: number; expires: string; permits?: number; lastPermit?: string; permitCity?: string;
}
interface SubsData { updated: string; source: string; subs: SubCompany[] }

const PAGE = 20;
const isGC = (s: string) => s.startsWith("General contractor");
const telHref = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;
const webSearch = (s: SubCompany) => `https://www.google.com/search?q=${encodeURIComponent(`${s.name} ${s.city} ${s.state}`)}`;

/** The base city typed in "Where" ("Denver", "denver, co"), if the directory has it. */
function cityFrom(where: string, cities: string[]): string {
  const c = where.split(",")[0].trim().toLowerCase();
  return cities.find((x) => x.toLowerCase() === c) ?? "";
}

/**
 * Colorado trade companies from public license records: specialty, business phone,
 * base city, and how many permits they pulled lately. Not listings: nobody signed
 * up and nothing is vetted.
 */
export default function SubsDirectory({ where }: { where: string }) {
  const [data, setData] = useState<SubsData | null>(null);
  const [failed, setFailed] = useState(false);
  const [cityPick, setCity] = useStored<string>("subs-city", "Denver");
  const [spec, setSpec] = useStored<string>("subs-spec", "");
  const [subsOnly, setSubsOnly] = useStored<boolean>("subs-only", true);
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/subs/co.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  const cities = useMemo(() => {
    const n = new Map<string, number>();
    for (const s of data?.subs ?? []) if (s.city && s.state === "CO") n.set(s.city, (n.get(s.city) ?? 0) + 1);
    return [...n].filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]).map(([c]) => c);
  }, [data]);
  const typed = cityFrom(where, cities);
  const city = typed || (cityPick === "" || cities.includes(cityPick) ? cityPick : "");
  const specs = useMemo(() => [...new Set((data?.subs ?? []).flatMap((s) => s.specialties))]
    .filter((s) => !subsOnly || !isGC(s)).sort(), [data, subsOnly]);
  const needle = q.trim().toLowerCase();
  const list = useMemo(() => (data?.subs ?? []).filter((s) =>
    (!city || s.city === city) && (!spec || s.specialties.includes(spec)) && (!subsOnly || s.specialties.some((x) => !isGC(x)))
    && (!needle || `${s.name} ${s.specialties.join(" ")} ${s.zip}`.toLowerCase().includes(needle))), [data, city, spec, subsOnly, needle]);
  useEffect(() => setShown(PAGE), [city, spec, subsOnly, needle]);

  if (failed) return null;
  return (
    <section className="rounded-2xl border border-line bg-surface">
      <div className="flex flex-col gap-3 p-4">
        <div>
          <div className="flex items-center gap-2"><Users className="h-5 w-5 text-hat-ink" /><h3 className="font-bold">Colorado subcontractors</h3></div>
          <p className="mt-1 text-sm text-mute">Trade companies holding a contractor license, with their specialty and business phone. The busiest ones (most permits lately) are listed first.</p>
        </div>
        {data && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <SelectField label="Based in" value={city} onChange={(v) => setCity(String(v))}
                options={[{ value: "", label: "All of Colorado" }, ...cities.map((c) => ({ value: c, label: c }))]} />
              <SelectField label="Specialty" value={specs.includes(spec) ? spec : ""} onChange={(v) => setSpec(String(v))}
                options={[{ value: "", label: "All trades" }, ...specs.map((s) => ({ value: s, label: s }))]} />
              <div className="col-span-2"><TextField label="Search" value={q} onChange={setQ} placeholder="Company name, trade or ZIP" /></div>
            </div>
            <label className="flex items-center gap-2 text-sm text-mute">
              <input type="checkbox" checked={subsOnly} onChange={(e) => setSubsOnly(e.target.checked)} className="h-4 w-4 accent-[var(--color-hat)]" />
              Trade subs only (hide general contractors)
            </label>
            <p className="text-sm text-mute" aria-live="polite"><b className="text-fg">{list.length.toLocaleString()} companies</b>{city ? ` based in ${city}` : " in Colorado"}{spec ? `, ${spec.toLowerCase()}` : ""}.</p>
          </>
        )}
        {!data && <p className="text-sm text-mute">Loading companies…</p>}
      </div>
      {list.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {list.slice(0, shown).map((s) => (
            <li key={`${s.name}-${s.zip}`} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold">{s.name}</div>
                  <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute"><Pin className="h-3.5 w-3.5 shrink-0" />{[s.street, s.city, s.state && `${s.state} ${s.zip}`].filter(Boolean).join(", ")}</div>
                </div>
                {s.permits ? (
                  <div className="shrink-0 text-right">
                    <div className="display tnum text-[20px] leading-none">{s.permits}</div>
                    <div className="mt-1 text-[11px] text-subtle">permits, 90 days</div>
                  </div>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.specialties.map((x) => <Pill key={x} tone={x === spec ? "hat" : "neutral"}>{x}</Pill>)}
                {s.permits ? <Pill tone="good">Busy in {s.permitCity}</Pill> : null}
              </div>
              <div className="mt-3 flex gap-2">
                {s.phone && <a className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-hat text-sm font-semibold text-[#111] active:opacity-80" href={telHref(s.phone)}><Phone className="h-4 w-4" />{s.phone}</a>}
                <a className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line" href={webSearch(s)} target="_blank" rel="noopener" aria-label={`Find ${s.name}'s website`}><Globe className="h-4 w-4" />Website</a>
              </div>
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && <div className="p-4 pt-0"><Button variant="secondary" className="w-full" onClick={() => setShown((n) => n + PAGE)}>Show more ({(list.length - shown).toLocaleString()} left)</Button></div>}
      {data && list.length === 0 && <p className="px-4 pb-4 text-center text-sm text-mute">No company matches. Try All of Colorado or another trade.</p>}
      {data && (
        <p className="flex gap-2 border-t border-line p-4 text-xs leading-relaxed text-subtle">
          <Info className="mt-px h-4 w-4 shrink-0" />
          <span>From public records: {data.source}. Updated {new Date(data.updated).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}. These companies didn&apos;t sign up and nothing here is verified. Check the license and insurance before you hire.</span>
        </p>
      )}
    </section>
  );
}
