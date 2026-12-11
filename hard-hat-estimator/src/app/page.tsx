"use client";
import Link from "next/link";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Footer, Pill, TabBar, money } from "@/components/ui";
import { Briefcase, Building, CALC_ICONS, ChevronRight, Clipboard, Pin, Tag, Users } from "@/components/icons";
import { BrandHat, HandlePill } from "@/components/brand";
import InstallPrompt from "@/components/InstallPrompt";
import BackupNudge from "@/components/BackupNudge";
import Onboarding from "@/components/Onboarding";
import { BASE_PATH, BRAND, PRO } from "@/lib/brand";
import { SPECS } from "@/calculators/specs";
import { useJobs } from "@/lib/jobs";
import { usePrices } from "@/lib/usePrices";
import { jobTotals } from "@/lib/quote";
import { homeOrder, roleTitle, useProfile, type HomeBlock, type LeadsCity, type Profile } from "@/lib/profile";

const calcs = ["drywall", "paint", "concrete", "framing", "roofing"] as const;

export default function Home() {
  const { jobs, loaded } = useJobs();
  const { prices, usingExamples, loaded: pricesLoaded } = usePrices();
  const recent = jobs.slice(0, 3);
  const { profile, loaded: profileLoaded } = useProfile();
  const [editing, setEditing] = useState(false);
  const role = profile?.role ?? null;
  const leads = useLeadsCity(profile);

  const blocks: Record<HomeBlock, ReactNode> = {
    start: profile?.role ? <StartHere profile={profile} leads={leads} /> : null,
    recent: recent.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">Pick up where you left off</h2>
            <Link href="/jobs" className="text-sm font-medium text-hat-ink">See all</Link>
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {recent.map((j) => (
              <li key={j.id}>
                <Link href={`/jobs/view?id=${j.id}`} className="flex items-center gap-3 px-4 py-3 active:bg-surface-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{j.name}</div>
                    <div className="truncate text-xs text-subtle">{j.client || "No client"} · {j.items.length} {j.items.length === 1 ? "item" : "items"}</div>
                  </div>
                  <span className="tnum text-sm font-semibold">{money(jobTotals(j, prices).bid.bid)}</span>
                  <ChevronRight className="h-4 w-4 text-subtle" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
    ),
    calcs: (
      <>
      <div className="px-1">
        <h2 className="display text-[26px] leading-[1.05]">{role === "owner" ? "Price out your project" : role ? "Estimate a job" : "What are we estimating?"}</h2>
        <p className="mt-1 text-sm text-mute">{role === "owner"
          ? "Type in your room and get a shopping list with prices, so you know what a fair bid looks like. Or do it yourself."
          : role ? "Material lists, labor and markup in seconds, then turn it into a bid and a quote PDF."
            : "Doing it yourself? Pick a project, type in your room and get a shopping list with prices. No sign-up, nothing to install."}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {calcs.map((id) => {
          const Icon = CALC_ICONS[id];
          return (
            <Link key={id} href={`/${id}`}
              className="flex min-h-[8.5rem] flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-colors active:border-hat/60 active:bg-surface-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat text-black"><Icon className="h-6 w-6" /></div>
              <div>
                <div className="display text-[22px] leading-none">{SPECS[id].title}</div>
                <div className="mt-1.5 min-h-[2.5em] text-xs leading-snug text-mute">{SPECS[id].blurb}</div>
              </div>
            </Link>
          );
        })}
        <Link href="/jobs" className="flex min-h-[8.5rem] flex-col justify-between rounded-2xl border-2 border-dashed border-line bg-surface-2 p-4 active:border-hat/60">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-fg"><Briefcase className="h-6 w-6" /></div>
          <div>
            <div className="display text-[22px] leading-none">My Jobs</div>
            <div className="mt-1.5 text-xs leading-snug text-mute">
              {loaded && jobs.length ? `${jobs.length} saved ${jobs.length === 1 ? "job" : "jobs"}` : "Estimates & bids"}
            </div>
          </div>
        </Link>
      </div>
      </>
    ),
    leads: (
      <Link href="/leads" className="flex items-center gap-3 rounded-2xl border-2 border-hat bg-surface p-4 active:bg-surface-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat text-black"><Building className="h-6 w-6" /></div>
        <div className="flex-1">
          <div className="display text-[22px] leading-none">Open jobs</div>
          <div className="mt-1 text-xs text-mute">{leads ? `${leads.jobs.toLocaleString()} permit leads in ${leads.name} right now. New every day.` : "New building permits in 18 cities and counties, from NYC to LA. New every day."}</div>
        </div>
        <ChevronRight className="h-5 w-5 text-subtle" />
      </Link>
    ),
    bids: (
      <Link href="/bids" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Clipboard className="h-6 w-6" /></div>
        <div className="flex-1">
          <div className="display text-[22px] leading-none">Bids</div>
          <div className="mt-1 text-xs text-mute">Public jobs to bid on &amp; get bids from other contractors</div>
        </div>
        <ChevronRight className="h-5 w-5 text-subtle" />
      </Link>
    ),
    pros: (
      <Link href="/pros" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Users className="h-6 w-6" /></div>
        <div className="flex-1">
          <div className="display text-[22px] leading-none">Local pros</div>
          <div className="mt-1 text-xs text-mute">{role === "owner" ? "Hire a pro near you, with reviews and license numbers" : role ? "Find subs, GCs to work under and referrals near you" : <>Hire a pro or find subs &amp; referrals near you</>}</div>
        </div>
        <ChevronRight className="h-5 w-5 text-subtle" />
      </Link>
    ),
    prices: (
      <Link href="/prices" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Tag className="h-6 w-6" /></div>
        <div className="flex-1">
          <div className="display text-[22px] leading-none">Prices</div>
          <div className="mt-1 text-xs text-mute">Your supplier&apos;s price for every material</div>
        </div>
        {pricesLoaded && (usingExamples ? <Pill tone="hat">Sample prices</Pill> : <Pill tone="good">Set</Pill>)}
        <ChevronRight className="h-5 w-5 text-subtle" />
      </Link>
    ),
    extras: (
      <div className="grid grid-cols-2 gap-3">
        <Link href="/pro" className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <span className="w-fit rounded-md bg-hat px-2 py-0.5 text-xs font-extrabold text-black">PRO</span>
          <span>
            <span className="display block text-[20px] leading-none">Go Pro</span>
            <span className="mt-1 block text-xs text-mute">{PRO.freeDuringLaunch ? "Free while we launch: quotes, bids & jobs" : "Quotes, bids & saved jobs"}</span>
          </span>
        </Link>
        <a href={BRAND.gearPage} target="_blank" rel="noopener" className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <span className="w-fit rounded-md bg-[#111] px-2 py-0.5 text-xs font-extrabold text-hat dark:bg-hat dark:text-black">Amazon</span>
          <span>
            <span className="display block text-[20px] leading-none">Gear we use</span>
            <span className="mt-1 block text-xs text-mute">The tools from our videos</span>
          </span>
        </a>
      </div>
    ),
  };

  return (
    <>
      <header className="relative bg-hat px-5 pb-9 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-[#111]">
        <div className="grid grid-cols-[1fr_76px] items-center gap-4">
          <div>
            <h1 className="text-[38px] leading-[1.02]">Hard Hat Estimator</h1>
            <p className="mt-1.5 max-w-[34ch] text-[15px] font-semibold leading-snug">Material lists, costs and pro quotes in seconds. Free, from the crew behind the tips.</p>
            <HandlePill className="mt-2.5" />
          </div>
          <BrandHat className="w-[76px] drop-shadow-[0_5px_0_rgba(0,0,0,0.18)]" />
        </div>
        <div className="hazard absolute inset-x-0 bottom-0 h-3" />
      </header>

      <main id="main" tabIndex={-1} className="outline-none flex flex-col gap-5 px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-5">
        <InstallPrompt />
        {loaded && <BackupNudge jobCount={jobs.length} />}
        {profileLoaded && profile?.role && (
          <div className="-mb-1 flex items-center gap-2 px-1 text-sm text-mute">
            <Pin className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate"><b className="font-semibold text-fg">{roleTitle(role)}</b>{profile.city ? ` · ${profile.city}` : ""}</span>
            <button type="button" onClick={() => setEditing(true)} className="h-9 rounded-full px-3 font-semibold text-hat-ink active:bg-surface-2">Change</button>
          </div>
        )}
        {profileLoaded && profile && !profile.role && (
          <button type="button" onClick={() => setEditing(true)} className="-mb-1 rounded-xl border border-dashed border-line px-4 py-3 text-left text-sm text-mute active:bg-surface-2">
            <b className="font-semibold text-fg">Set up the app for you.</b> Tell us if you&apos;re bidding out a job, a GC or a sub, and your city.
          </button>
        )}
        {homeOrder(role).map((b) => <Fragment key={b}>{blocks[b]}</Fragment>)}

        <Footer />
      </main>
      <TabBar />
      {profileLoaded && (editing || profile === null) && <Onboarding initial={profile} onClose={() => setEditing(false)} />}
    </>
  );
}

/** The open jobs city in the profile, with its live counts (null until loaded or when there's none). */
function useLeadsCity(profile: Profile | null): (LeadsCity & { id: string }) | null {
  const [city, setCity] = useState<(LeadsCity & { id: string }) | null>(null);
  const id = profile?.leadsCity ?? "";
  useEffect(() => {
    setCity(null);
    if (!id) return;
    let live = true;
    fetch(`${BASE_PATH}/data/leads/index.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((all: Record<string, LeadsCity>) => { if (live && all[id]?.jobs) setCity({ ...all[id], id }); })
      .catch(() => {});
    return () => { live = false; };
  }, [id]);
  return city;
}

function StartLink({ href, title, sub, strong }: { href: string; title: string; sub: string; strong?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-3 rounded-xl px-4 py-3 ${strong ? "bg-[#111] text-white active:bg-black" : "bg-white/55 active:bg-white/80"}`}>
      <span className="min-w-0 flex-1">
        <span className={`block font-bold ${strong ? "text-hat" : ""}`}>{title}</span>
        <span className={`block text-[13px] leading-snug ${strong ? "text-[#C6C2B8]" : "text-[#333]"}`}>{sub}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0" />
    </Link>
  );
}

/** The first thing each role should do, at the top of the home screen. */
function StartHere({ profile, leads }: { profile: Profile; leads: (LeadsCity & { id: string }) | null }) {
  const place = profile.city || "your area";
  const n = (x: number) => x.toLocaleString();
  return (
    <section className="rounded-2xl bg-hat p-4 text-[#111]" aria-labelledby="start-title">
      <h2 id="start-title" className="display px-1 text-[24px] leading-none">
        {profile.role === "owner" ? "Get bids on your job" : profile.role === "gc" ? `Find work in ${place}` : `Get on jobs in ${place}`}
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {profile.role === "owner" && <>
          <StartLink strong href="/jobs?new=bids" title="Post your job for bids" sub="Add the address and what you want done, then text or email it to pros in one tap." />
          <StartLink href="/pros" title={`Find pros near ${place}`} sub="Browse local contractors, check licenses and reviews." />
        </>}
        {profile.role === "gc" && <>
          {leads && leads.open > 0
            ? <StartLink strong href="/leads" title={`${n(leads.open)} jobs with no contractor yet`} sub={`Permit applications in ${leads.name} that haven't named a builder. Updated daily.`} />
            : leads ? <StartLink strong href="/leads" title={`${n(leads.permitted)} new permits in ${leads.name}`} sub="Jobs the city just approved. Updated daily." />
              : <StartLink strong href="/bids" title="Public jobs to bid on" sub="Your state's bid board and local public bids." />}
          <StartLink href="/pros" title="Line up subs" sub="Find subs near you, or send a job out for sub bids." />
        </>}
        {profile.role === "sub" && <>
          {leads && leads.permitted > 0
            ? <StartLink strong href="/leads" title={`${n(leads.permitted)} jobs that just got a permit`} sub={`A builder is hired in ${leads.name}: reach out for your trade. Updated daily.`} />
            : leads ? <StartLink strong href="/leads" title={`${n(leads.open)} open jobs in ${leads.name}`} sub="Permit applications filed with the city. Updated daily." />
              : <StartLink strong href="/bids" title="Public jobs to bid on" sub="Your state's bid board and local public bids." />}
          <StartLink href="/pros" title="Find GCs to work under" sub="Contractors on new permits and listed pros near you." />
        </>}
      </div>
    </section>
  );
}
