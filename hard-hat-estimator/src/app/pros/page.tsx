"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { BRAND, DIRECTORY } from "@/lib/brand";
import { TRADES, findPros, type Mode } from "@/lib/directory";
import { cloudEnabled } from "@/lib/cloud/api";
import { useStored } from "@/lib/storage";
import { useDirectory } from "@/lib/useDirectory";
import { Button, Disclaimer, Footer, Page, Segmented, TabBar, TopBar } from "@/components/ui";
import { Heart, Info, Pin, Plus, Search, Users } from "@/components/icons";
import { ListingCard, tradeIcon, useSaved } from "@/components/pros/kit";
import PermitContractors from "@/components/pros/PermitContractors";
import SubsDirectory from "@/components/pros/SubsDirectory";

/** "List your business": the in-app listing when the cloud is on, else the Google Form. */
function GetListed({ compact = false }: { compact?: boolean }) {
  const label = compact ? "List business" : "List your business — free";
  const btn = (
    <Button variant={compact ? "secondary" : "primary"} size={compact ? "md" : "lg"} className={compact ? "" : "w-full"}>
      <Plus className="h-5 w-5" />{cloudEnabled || DIRECTORY.applyUrl ? label : "DM “LIST ME” on Instagram"}
    </Button>
  );
  if (cloudEnabled) return <Link href="/pros/me" className={compact ? "" : "block"}>{btn}</Link>;
  return <a href={DIRECTORY.applyUrl || BRAND.socials.instagramDm} target="_blank" rel="noopener" className={compact ? "" : "block"}>{btn}</a>;
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold ${on ? "border-fg bg-fg text-ink" : "border-line bg-surface text-mute"}`}>
      {children}
    </button>
  );
}

export default function ProsPage() {
  const { pros, status, cachedAt, loaded } = useDirectory();
  const [where, setWhere] = useStored<string>("pros-where", "");
  const [mode, setMode] = useStored<Mode>("pros-mode", "hire");
  const [trade, setTrade] = useState("");
  const [available, setAvailable] = useStored<boolean>("pros-f-available", false);
  const [licensed, setLicensed] = useStored<boolean>("pros-f-licensed", false);
  const [insured, setInsured] = useStored<boolean>("pros-f-insured", false);
  const [byRating, setByRating] = useStored<boolean>("pros-f-rating", false);
  const [savedOnly, setSavedOnly] = useState(false);
  const { saved } = useSaved();
  useEffect(() => { setTrade(new URLSearchParams(window.location.search).get("trade") ?? ""); }, []);

  const { near, other } = findPros(pros, { trade, where, mode, available, licensed, insured, sort: byRating ? "rating" : "best", only: savedOnly ? saved : undefined });
  const open = Boolean(DIRECTORY.csvUrl) || cloudEnabled;
  const filtered = available || licensed || insured || savedOnly;
  const clear = () => { setAvailable(false); setLicensed(false); setInsured(false); setSavedOnly(false); setTrade(""); };
  const count = near.length + other.length;

  return (
    <>
      <TopBar title="Local pros" back={null} action={open ? <div className="mr-1"><GetListed compact /></div> : undefined} />
      <Page>
        <div data-wide className="flex flex-col gap-4">
          <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
            <h2 className="display text-[30px] leading-none">Find a pro. Find your crew.</h2>
            <p className="mt-2 font-semibold">Browse local subs and pros by trade: photos of their work, reviews, and who&apos;s free now.</p>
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
              {/* Search pill */}
              <div className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-10 -mx-4 bg-ink/95 px-4 pb-2 pt-1 backdrop-blur">
                <label className="flex h-14 items-center gap-3 rounded-full border border-line bg-surface pl-5 pr-2 shadow-[0_2px_12px_rgba(0,0,0,.12)] field-focus">
                  <Search className="h-5 w-5 shrink-0 text-fg" />
                  <span className="sr-only">City, ST or ZIP</span>
                  <input value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Where? City, ST or ZIP" inputMode="text" autoComplete="postal-code"
                    className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none placeholder:font-normal placeholder:text-subtle" />
                  {where && <button type="button" onClick={() => setWhere("")} className="h-10 rounded-full px-3 text-sm font-semibold text-mute">Clear</button>}
                </label>
              </div>

              <Segmented label="I want to" value={mode} onChange={setMode}
                options={[{ value: "hire", label: "Hire a pro" }, { value: "network", label: "Find subs & referrals" }]} />

              {/* Trade categories */}
              <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4" role="tablist" aria-label="Trade">
                {["", ...TRADES].map((t) => {
                  const Icon = t ? tradeIcon(t) : Users;
                  const on = trade === t;
                  return (
                    <button key={t || "all"} role="tab" aria-selected={on} onClick={() => setTrade(t)}
                      className={`flex min-w-[4.5rem] shrink-0 flex-col items-center gap-1 border-b-2 px-2 pb-2 pt-1 text-xs font-semibold ${on ? "border-fg text-fg" : "border-transparent text-mute"}`}>
                      <Icon className="h-6 w-6" />{t || "All"}
                    </button>
                  );
                })}
              </div>

              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                <Chip on={available} onClick={() => setAvailable(!available)}>Available now</Chip>
                <Chip on={licensed} onClick={() => setLicensed(!licensed)}>Licensed</Chip>
                <Chip on={insured} onClick={() => setInsured(!insured)}>Insured</Chip>
                <Chip on={byRating} onClick={() => setByRating(!byRating)}>Top rated</Chip>
                <Chip on={savedOnly} onClick={() => setSavedOnly(!savedOnly)}><Heart className="h-4 w-4" />Saved{saved.length ? ` (${saved.length})` : ""}</Chip>
              </div>

              {status === "loading" && !pros.length && <p className="text-center text-sm text-mute">Loading pros…</p>}
              {status === "offline" && <p className="flex items-center gap-2 text-xs text-subtle"><Info className="h-4 w-4" />Offline — showing the list saved {cachedAt ? new Date(cachedAt).toLocaleDateString() : "earlier"}.</p>}

              {loaded && status !== "loading" && count === 0 && (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-5 py-7 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hat/15 text-hat-ink"><Users className="h-6 w-6" /></div>
                  <p className="mt-3 font-semibold">{savedOnly && !saved.length ? "Nothing saved yet. Tap the heart on a pro to keep them here." : `No ${trade ? trade.toLowerCase() + " " : ""}pros listed ${where ? "near " + where : "yet"}${filtered ? " with those filters" : ""}.`}</p>
                  {filtered && <button className="mt-2 text-sm font-semibold text-hat-ink underline underline-offset-2" onClick={clear}>Clear filters</button>}
                  <p className="mt-2 text-sm text-mute">Be the first in your area — listing is free. Know a good one? Send them this app.</p>
                  <p className="mt-3 text-sm text-mute">Need someone now? <Link href="/bids" className="font-semibold text-hat-ink underline underline-offset-2">Send a job out for bids</Link> to any contractor, and check their license on your state&apos;s lookup from there.</p>
                </div>
              )}
              {near.length > 0 && (
                <section>
                  <h3 className="mb-3 px-1 text-sm font-semibold text-mute">
                    {where ? <><Pin className="mr-1 inline h-4 w-4" />{near.length} near {where}</> : `${near.length} pro${near.length === 1 ? "" : "s"}`}
                  </h3>
                  <ul className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{near.map((p) => <ListingCard key={p.id} p={p} />)}</ul>
                </section>
              )}
              {other.length > 0 && (
                <section>
                  <h3 className="mb-3 px-1 text-sm font-semibold text-mute">Other areas</h3>
                  <ul className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{other.map((p) => <ListingCard key={p.id} p={p} />)}</ul>
                </section>
              )}

              <div className="mx-auto w-full max-w-xl"><GetListed /></div>
              <p className="-mt-2 px-1 text-center text-xs text-subtle">Approved listings are public: business name, photos, trades, city, phone, email, website and license #.</p>

              <SubsDirectory where={where} />
              <PermitContractors where={where} />
            </>
          )}

          <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle">
            <Info className="mt-px h-4 w-4 shrink-0" />
            <span>Listings are submitted by the businesses and reviewed by Hard Hat Facts, but licenses, insurance and work quality aren&apos;t verified. Reviews come from signed-in users and aren&apos;t checked against real jobs. Check the license, ask for proof of insurance and get a written quote before you hire.
              {" "}<a className="font-semibold text-mute underline" href={BRAND.socials.instagramDm} target="_blank" rel="noopener">Report a listing</a></span>
          </p>
          <Disclaimer />
          <Footer />
        </div>
      </Page>
      <TabBar />
    </>
  );
}
