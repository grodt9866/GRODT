"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useJobs } from "@/lib/jobs";
import { useStored } from "@/lib/storage";
import { BASE_PATH } from "@/lib/brand";
import { usePrices } from "@/lib/usePrices";
import { jobTotals } from "@/lib/quote";
import { DEFAULT_PROFILE, type Profile } from "@/lib/estimator";
import {
  COLORADO_BOARDS, STATE_NAMES, WORK_LABEL, compactMoney, daysLeft, statesIn, estimatorLink, filterContracts, isListRange, jobForContract, suggestBid,
  type BidsData, type OpenContract, type WorkType,
} from "@/lib/openContracts";
import { localBidSearchUrl, stateFromArea } from "@/lib/bids";
import { FEDERAL, STATE_BOARDS, boardFor } from "@/lib/stateBoards";
import { stateSlug } from "@/lib/stateSlug";
import { Card, Disclaimer, Footer, Label, NumberField, Page, Pill, Section, SelectField, TabBar, Toggle, TopBar } from "@/components/ui";
import { Briefcase, Building, ChevronRight, External, Info, Plus, Search, Shield, Tag } from "@/components/icons";

function LinkRow({ href, title, detail, icon: Icon = Building }: { href: string; title: string; detail: string; icon?: typeof Building }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="flex items-center gap-3 px-4 py-3.5 active:bg-surface-2">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Icon className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold leading-snug">{title}</div>
        <div className="text-xs text-subtle">{detail}</div>
      </div>
      <External className="h-4 w-4 shrink-0 text-subtle" />
    </a>
  );
}

const dollars = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const today = () => new Date().toISOString().slice(0, 10);
const dueText = (left: number) => (left === 0 ? "Due today" : left === 1 ? "Due tomorrow" : `Due in ${left} days`);
const fmtDue = (d: string) => new Date(d.slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-sm font-semibold ${on ? "border-hat bg-hat text-black" : "border-line bg-surface text-fg active:bg-surface-2"}`}>
      {children}
    </button>
  );
}

function ContractCard({ c, data, profile, yourBid }: { c: OpenContract; data: BidsData; profile: Profile; yourBid?: { jobId: string; total: number } }) {
  const city = data.cities[c.city];
  const left = daysLeft(c.due, today());
  const sug = suggestBid(c, data.comparables, profile);
  const list = c.prequalified || isListRange(c.estimate);
  const cityShort = c.city === "nyc" ? "NYC" : c.city === "la" ? "LA" : c.city === "cdot" ? "CDOT" : city?.name ?? "";
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {c.status === "upcoming"
          ? <Pill>Coming soon · ad {left <= 0 ? "any day" : fmtDue(c.due)}</Pill>
          : <Pill tone={left <= 3 ? "hat" : "neutral"}>{dueText(left)} · {fmtDue(c.due)}</Pill>}
        <Pill>{WORK_LABEL[c.type]}</Pill>
        {list && <Pill>Qualification list</Pill>}
      </div>
      <h3 className="mt-2 font-semibold leading-snug">{c.title}</h3>
      <p className="text-xs text-subtle">{c.place && c.place !== city?.name ? `${c.place} · ` : ""}{c.agency}{c.agency.includes(city?.name ?? "\u0000") ? "" : ` · ${city?.name ?? c.city}`}{c.method ? ` · ${c.method}` : ""}{c.project ? ` · ${c.project}` : ""}</p>

      <div className="mt-3 rounded-xl bg-surface-2 p-3">
        {yourBid ? (
          <Link href={`/jobs/view?id=${yourBid.jobId}`} className="flex items-center justify-between gap-2">
            <span><span className="block text-xs font-semibold uppercase tracking-[0.06em] text-mute">Your bid</span><span className="display tnum text-2xl">{dollars(yourBid.total)}</span></span>
            <span className="flex items-center gap-1 text-sm font-semibold text-hat-ink">Open job<ChevronRight className="h-4 w-4" /></span>
          </Link>
        ) : sug ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">Suggested bid</span>
              <span className="display tnum text-2xl">{dollars(sug.amount)}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-subtle">
              {sug.basis === "estimate"
                ? <>{c.city === "cdot" ? "CDOT budget" : "Agency estimate"} {c.estimate?.min && c.estimate?.max && c.estimate.min !== c.estimate.max ? `${compactMoney(c.estimate.min)}–${compactMoney(c.estimate.max)}` : `${c.estimate?.max && !c.estimate?.min ? "under " : ""}${compactMoney(sug.reference)}`}</>
                : <>Middle of {sug.range?.n} similar {cityShort} contracts awarded in the last 18 months</>}
              {sug.range && <>{sug.basis === "estimate" ? ". Similar awards: " : ", most "}{compactMoney(sug.range.low)}–{compactMoney(sug.range.high)}</>}
              {Math.abs(sug.factor - 1) > 0.005 && <>. Adjusted {sug.factor > 1 ? "up" : "down"} {Math.round(Math.abs(sug.factor - 1) * 100)}% for your margins</>}.
            </p>
          </>
        ) : list ? (
          <p className="text-sm"><span className="font-semibold">Get on the list, no price yet.</span> <span className="text-mute">Qualify now and you can bid on its jobs later{c.estimate ? ` (${c.estimate.min ? compactMoney(c.estimate.min) : "up to"}${c.estimate.min && c.estimate.max ? "–" : c.estimate.min ? "+" : " "}${c.estimate.max ? compactMoney(c.estimate.max) : ""} each)` : ""}.</span></p>
        ) : (
          <p className="text-sm text-mute">Not enough similar awards to suggest a number. Price it with your rates.</p>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        {!list && (
          <Link href={estimatorLink(c, city?.name ?? "")} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-hat px-3 text-sm font-semibold text-black active:bg-hat-dark">
            <Tag className="h-4 w-4" />{yourBid ? "Price it again" : "Price it with my rates"}
          </Link>
        )}
        <a href={c.url} target="_blank" rel="noopener" className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold active:bg-surface-2 ${list ? "flex-1" : ""}`}>
          Notice &amp; plans<External className="h-4 w-4" />
        </a>
      </div>
    </li>
  );
}

const TYPES = Object.keys(WORK_LABEL) as WorkType[];

function OpenContracts({ jobs }: { jobs: ReturnType<typeof useJobs>["jobs"] }) {
  const [data, setData] = useState<BidsData | null>(null);
  const [err, setErr] = useState(false);
  const [st, setSt] = useStored<string>("bids-region", "CO");
  const [city, setCity] = useStored<string>("bids-city", "");
  const [hideUpcoming, setHideUpcoming] = useStored<boolean>("bids-hide-upcoming", false);
  const [types, setTypes] = useStored<WorkType[]>("bids-types", []);
  const [within, setWithin] = useStored<number>("bids-within", 0);
  const [hidePQL, setHidePQL] = useStored<boolean>("bids-hide-lists", false);
  const [shown, setShown] = useState(15);
  const [rawProfile, setProfile] = useStored<Profile>("estimator-profile", DEFAULT_PROFILE);
  const profile: Profile = { ...DEFAULT_PROFILE, ...rawProfile };
  const { prices } = usePrices();
  useEffect(() => {
    fetch(`${BASE_PATH}/data/bids.json`, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setErr(true));
  }, []);
  const list = useMemo(() => (data ? filterContracts(data.contracts, { state: st, city, types, within, hidePQL, hideUpcoming }, today(), data.cities) : []), [data, st, city, types, within, hidePQL, hideUpcoming]);
  const setPct = (k: "overheadPct" | "markupPct", v: string) => { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n <= 100) setProfile({ ...profile, [k]: n }); };

  if (err) return <Card><p className="text-sm text-mute">Couldn&apos;t load open contracts. Check your connection and try again.</p></Card>;
  if (!data) return <Card><p className="text-sm text-mute">Loading open contracts…</p></Card>;
  const inState = (id: string) => !st || data.cities[id]?.state === st;
  const present = TYPES.filter((t) => data.contracts.some((c) => c.type === t && inState(c.city) && (!city || c.city === city)));
  const places = Object.entries(data.cities).filter(([id]) => inState(id) && data.contracts.some((c) => c.city === id));
  const upcoming = list.filter((c) => c.status === "upcoming").length;
  return (
    <Card flush>
      <div className="px-4 pt-4"><Label right={<Pill tone="hat">{list.length - upcoming} open{upcoming ? ` · ${upcoming} soon` : ""}</Pill>}>Open public contracts</Label></div>
      <div className="mt-1 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="State">
        {statesIn(data).map((code) => <Chip key={code} on={st === code} onClick={() => { setSt(code); setCity(""); }}>{STATE_NAMES[code] ?? code}</Chip>)}
        <Chip on={!st} onClick={() => { setSt(""); setCity(""); }}>All states</Chip>
      </div>
      {places.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Agency">
          <Chip on={!city} onClick={() => setCity("")}>{st ? `All ${STATE_NAMES[st] ?? st}` : "Everywhere"}</Chip>
          {places.map(([id, c]) => <Chip key={id} on={city === id} onClick={() => setCity(city === id ? "" : id)}>{c.name}</Chip>)}
        </div>
      )}
      <div className="mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
        {present.map((t) => <Chip key={t} on={types.includes(t)} onClick={() => setTypes(types.includes(t) ? types.filter((x) => x !== t) : [...types, t])}>{WORK_LABEL[t]}</Chip>)}
      </div>
      <div className="grid grid-cols-2 items-end gap-3 px-4 pt-2">
        <SelectField label="Bids due" value={within} onChange={(v) => setWithin(Number(v))}
          options={[{ value: 0, label: "Any time" }, { value: 7, label: "Next 7 days" }, { value: 14, label: "Next 2 weeks" }, { value: 30, label: "Next 30 days" }]} />
        <Toggle label="Hide qualification lists" value={hidePQL} onChange={setHidePQL} />
        {data.contracts.some((c) => c.status === "upcoming" && inState(c.city)) && (
          <div className="col-span-2"><Toggle label="Show projects coming soon (not advertised yet)" value={!hideUpcoming} onChange={(v) => setHideUpcoming(!v)} /></div>
        )}
      </div>
      {list.length === 0 ? (
        <p className="mt-3 border-t border-line p-4 text-sm text-mute">Nothing matches. Try fewer filters.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {list.slice(0, shown).map((c) => {
            const j = jobForContract(jobs, c.id);
            return <ContractCard key={c.id} c={c} data={data} profile={profile} yourBid={j ? { jobId: j.id, total: jobTotals(j, prices).bid.bid } : undefined} />;
          })}
        </ul>
      )}
      {list.length > shown && (
        <button type="button" onClick={() => setShown(shown + 15)} className="w-full border-t border-line py-3.5 text-sm font-semibold text-hat-ink active:bg-surface-2">Show {Math.min(15, list.length - shown)} more</button>
      )}
      {st === "CO" && (
        <div className="border-t border-line px-4 py-3">
          <Section title="More Colorado bid boards" summary={`${COLORADO_BOARDS.length} official sites`}>
            <ul className="-mx-1 divide-y divide-line">
              {COLORADO_BOARDS.map((b) => (
                <li key={b.url}>
                  <a href={b.url} target="_blank" rel="noopener" className="flex items-center gap-3 px-1 py-2.5 active:bg-surface-2">
                    <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{b.name}</span><span className="block text-xs text-subtle">{b.note}</span></span>
                    <External className="h-4 w-4 shrink-0 text-subtle" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}
      <div className="border-t border-line px-4 py-3">
        <Section title="Your margins" summary={`${profile.overheadPct}% overhead · ${profile.markupPct}% markup`}>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Overhead" unit="%" value={String(profile.overheadPct)} onChange={(v) => setPct("overheadPct", v)} />
            <NumberField label="Markup (profit)" unit="%" value={String(profile.markupPct)} onChange={(v) => setPct("markupPct", v)} />
          </div>
          <p className="mt-2 text-xs text-subtle">Same numbers as the Estimator. Suggestions assume 10% overhead and 20% markup and move with yours. &quot;Price it&quot; builds a real bid from your crew, rates and materials.</p>
        </Section>
      </div>
      <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-subtle">
        Updated {data.updated}. From {Object.values(data.cities).filter((c) => !st || c.state === st).map((c) => c.source).join("; ")}. A suggested bid is a starting point, not a price: read the plans, specs, bonding and insurance requirements before you bid.
      </p>
    </Card>
  );
}

export default function BidsPage() {
  const { jobs, loaded } = useJobs();
  const [where] = useStored<string>("pros-where", "");
  const [state, setState, stateLoaded] = useStored<string>("bids-state", "");
  useEffect(() => {
    if (stateLoaded && !state && loaded) {
      const guess = [where, ...jobs.map((j) => j.address)].map(stateFromArea).find((c) => c && boardFor(c));
      if (guess) setState(guess);
    }
  }, [stateLoaded, loaded, state, where, jobs, setState]);
  const board = boardFor(state);
  const recent = [...jobs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  return (
    <>
      <TopBar title="Bids" back={null} />
      <Page>
        <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
          <h2 className="display text-[30px] leading-none">Find work. Price it. Win it.</h2>
          <p className="mt-2 font-semibold">Open public contracts with a suggested bid from your own margins.</p>
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

        <OpenContracts jobs={jobs} />

        <Card flush>
          <div className="px-4 pt-4"><Label right={<Pill>Homeowners &amp; GCs</Pill>}>Get bids on your job</Label></div>
          <p className="-mt-1 px-4 pb-3 text-sm text-mute">Open a job, then tap <span className="font-semibold text-fg">Send bid request</span>. Text listed pros in one tap, or send it to anyone with a scope PDF.</p>
          {loaded && recent.length > 0 ? (
            <ul className="divide-y divide-line border-t border-line">
              {recent.map((j) => (
                <li key={j.id}>
                  <Link href={`/jobs/view?id=${j.id}#bids`} className="flex items-center gap-3 px-4 py-3 active:bg-surface-2">
                    <Briefcase className="h-5 w-5 shrink-0 text-hat-ink" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{j.name}</div>
                      <div className="truncate text-xs text-subtle">{j.bidRequest?.trade || j.client || "No trade set"}</div>
                    </div>
                    {(j.bidsIn?.length ?? 0) > 0 && <Pill tone="hat">{j.bidsIn!.length} {j.bidsIn!.length === 1 ? "bid" : "bids"}</Pill>}
                    <ChevronRight className="h-4 w-4 text-subtle" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-t border-line p-4">
              <Link href="/jobs" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-hat font-semibold text-black active:bg-hat-dark">
                <Plus className="h-5 w-5" />Create a job
              </Link>
            </div>
          )}
        </Card>

        <Card flush>
          <div className="px-4 pt-4"><Label right={<Pill>Every state</Pill>}>More public bid boards</Label></div>
          <div className="px-4 pb-4">
            <SelectField label="Your state" value={state} onChange={setState}
              options={[{ value: "", label: "Choose your state" }, ...STATE_BOARDS.map((s) => ({ value: s.code, label: s.name }))]} />
          </div>
          <div className="divide-y divide-line border-t border-line">
            {board && <>
              <LinkRow href={board.bids} title={board.bidsLabel} detail={board.bidsSearch ? `Search for ${board.name}'s official bid board` : `${board.name} state bids & solicitations`} />
              {board.bids2 && <LinkRow href={board.bids2} title={board.bids2Label || "Construction bids"} detail={`${board.name} construction & road work`} />}
              <LinkRow href={localBidSearchUrl(where && stateFromArea(where) === board.code ? where : board.name)} icon={Search}
                title="City, county & school district bids" detail="Local agencies post their own — search near you" />
              {board.license && <LinkRow href={board.license} icon={Shield} title={`${board.name} license lookup`}
                detail={board.licenseNote ? "Check what's licensed in your state" : "Verify a contractor's license"} />}
            </>}
            <LinkRow href={FEDERAL.bids} title={FEDERAL.bidsLabel} detail="Federal jobs — every state" />
          </div>
          {board?.licenseNote && <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-subtle">{board.licenseNote}</p>}
        </Card>

        <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle">
          <Info className="mt-px h-4 w-4 shrink-0" />
          <span>Links go to official government sites. Hard Hat Facts isn&apos;t affiliated with them. Most portals need a free vendor registration before you can download plans or submit a bid — read each solicitation&apos;s bonding, insurance and licensing requirements.</span>
        </p>
        <nav aria-labelledby="by-state" className="rounded-2xl border border-line bg-surface p-4">
          <h2 id="by-state" className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-mute">Bid boards by state</h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {STATE_BOARDS.map((s) => (
              <li key={s.code}><Link href={`/bids/${stateSlug(s)}/`} className="inline-flex min-h-9 items-center text-hat-ink underline-offset-2 active:underline">{s.name}</Link></li>
            ))}
          </ul>
        </nav>
        <Disclaimer />
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
