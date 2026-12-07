"use client";
import { useEffect, useMemo, useState } from "react";
import { BRAND, DIRECTORY } from "@/lib/brand";
import { TRADES, contactLinks, findPros, parseCSV, rowsToPros, type Mode, type Pro } from "@/lib/directory";
import { useStored } from "@/lib/storage";
import { Button, Disclaimer, Footer, Page, Pill, Segmented, TabBar, TopBar } from "@/components/ui";
import { Globe, Info, Mail, Message, Phone, Pin, Plus, Users } from "@/components/icons";

type Cache = { at: string; csv: string };

function useDirectory() {
  const [cache, setCache, loaded] = useStored<Cache | null>("directory-cache", null);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "offline">("idle");
  useEffect(() => {
    if (!DIRECTORY.csvUrl || !loaded) return;
    setStatus("loading");
    fetch(DIRECTORY.csvUrl, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((csv) => { setCache({ at: new Date().toISOString(), csv }); setStatus("ok"); })
      .catch(() => setStatus("offline"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  const pros = useMemo(() => (cache ? rowsToPros(parseCSV(cache.csv)) : []), [cache]);
  return { pros, status, cachedAt: cache?.at, loaded };
}

function GetListed({ compact = false }: { compact?: boolean }) {
  const href = DIRECTORY.applyUrl || BRAND.socials.instagramDm;
  return (
    <a href={href} target="_blank" rel="noopener" className={compact ? "" : "block"}>
      <Button variant={compact ? "secondary" : "primary"} size={compact ? "md" : "lg"} className={compact ? "" : "w-full"}>
        <Plus className="h-5 w-5" />{compact ? "Get listed" : DIRECTORY.applyUrl ? "Get your business listed" : "DM “LIST ME” on Instagram"}
      </Button>
    </a>
  );
}

function ProCard({ p }: { p: Pro }) {
  const c = contactLinks(p);
  const btn = "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-2 text-sm font-semibold active:bg-line";
  return (
    <li className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-hat font-[family-name:var(--font-display)] text-xl text-black">
          {p.business.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{p.business}</span>
            {p.featured && <span className="rounded-md bg-hat px-1.5 py-0.5 text-[10px] font-extrabold text-black">FEATURED</span>}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[13px] text-mute">
            <Pin className="h-3.5 w-3.5" />{[p.city, p.state].filter(Boolean).join(", ")} {p.zip}
            {p.license && <span className="text-subtle"> · Lic. {p.license}</span>}
          </div>
        </div>
      </div>
      {p.trades.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{p.trades.map((t) => <Pill key={t}>{t}</Pill>)}</div>}
      {p.about && <p className="mt-2.5 text-sm leading-relaxed">{p.about}</p>}
      {p.openTo.length > 0 && <p className="mt-2 text-xs text-subtle">Open to: {p.openTo.join(" · ")}</p>}
      <div className="mt-3 flex gap-2">
        {c.call && <a className={btn} href={c.call}><Phone className="h-4 w-4" />Call</a>}
        {c.text && <a className={btn} href={c.text}><Message className="h-4 w-4" />Text</a>}
        {c.email && <a className={btn} href={c.email}><Mail className="h-4 w-4" />Email</a>}
        {c.web && <a className={btn} href={c.web} target="_blank" rel="noopener nofollow ugc"><Globe className="h-4 w-4" />{c.webLabel}</a>}
      </div>
    </li>
  );
}

export default function ProsPage() {
  const { pros, status, cachedAt, loaded } = useDirectory();
  const [where, setWhere] = useStored<string>("pros-where", "");
  const [mode, setMode] = useStored<Mode>("pros-mode", "hire");
  const [trade, setTrade] = useState("");
  useEffect(() => { setTrade(new URLSearchParams(window.location.search).get("trade") ?? ""); }, []);

  const { near, other } = findPros(pros, { trade, where, mode });
  const open = Boolean(DIRECTORY.csvUrl);

  return (
    <>
      <TopBar title="Local pros" back={null} action={open ? <div className="mr-1"><GetListed compact /></div> : undefined} />
      <Page>
        <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
          <h2 className="display text-[30px] leading-none">Find a pro. Find your crew.</h2>
          <p className="mt-2 font-semibold">Homeowners: hire someone local. Contractors: find subs, referrals and help nearby.</p>
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

        {!open ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hat/15 text-hat-ink"><Users className="h-6 w-6" /></div>
            <p className="mt-4 text-lg font-bold">The directory opens soon</p>
            <p className="mt-1 text-sm text-mute">Be one of the first pros listed in your area. Founding listings are free.</p>
            <div className="mt-5 w-full"><GetListed /></div>
          </div>
        ) : (
          <>
            <Segmented label="I want to" value={mode} onChange={setMode}
              options={[{ value: "hire", label: "Hire a pro" }, { value: "network", label: "Network" }]} />
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-mute">Where?</span>
              <div className="flex h-14 items-center gap-2 rounded-xl border border-line bg-ink px-3 focus-within:border-hat focus-within:ring-2 focus-within:ring-hat/20">
                <Pin className="h-5 w-5 text-subtle" />
                <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="ZIP code or city, ST" inputMode="text" autoComplete="postal-code"
                  className="w-full bg-transparent text-lg font-semibold outline-none placeholder:font-normal placeholder:text-subtle" />
              </div>
            </label>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {["", ...TRADES].map((t) => (
                <button key={t || "all"} onClick={() => setTrade(t)}
                  className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${trade === t ? "border-hat bg-hat text-black" : "border-line bg-surface text-mute"}`}>
                  {t || "All trades"}
                </button>
              ))}
            </div>

            {status === "loading" && !pros.length && <p className="text-center text-sm text-mute">Loading pros…</p>}
            {status === "offline" && <p className="flex items-center gap-2 text-xs text-subtle"><Info className="h-4 w-4" />Offline — showing the list saved {cachedAt ? new Date(cachedAt).toLocaleDateString() : "earlier"}.</p>}

            {loaded && status !== "loading" && near.length === 0 && other.length === 0 && (
              <div className="rounded-2xl border border-dashed border-line p-6 text-center">
                <p className="font-semibold">No {trade ? trade.toLowerCase() + " " : ""}pros listed {where ? "near " + where : "yet"}.</p>
                <p className="mt-1 text-sm text-mute">Know a good one? Send them this app.</p>
              </div>
            )}
            {near.length > 0 && (
              <section>
                {where && <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">Near {where}</h3>}
                <ul className="flex flex-col gap-3">{near.map((p) => <ProCard key={p.id} p={p} />)}</ul>
              </section>
            )}
            {other.length > 0 && (
              <section>
                <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">Other areas</h3>
                <ul className="flex flex-col gap-3">{other.map((p) => <ProCard key={p.id} p={p} />)}</ul>
              </section>
            )}
            <GetListed />
          </>
        )}

        <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle">
          <Info className="mt-px h-4 w-4 shrink-0" />
          <span>Listings are submitted by the businesses and approved by Hard Hat Facts. We don&apos;t verify licenses, insurance or work quality — check your state&apos;s license lookup, ask for proof of insurance and get a written quote before hiring.
            {" "}<a className="font-semibold text-mute underline" href={BRAND.socials.instagramDm} target="_blank" rel="noopener">Report a listing</a></span>
        </p>
        <Disclaimer />
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
