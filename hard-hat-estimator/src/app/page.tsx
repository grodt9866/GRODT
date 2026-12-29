"use client";
import Link from "next/link";
import { Footer, Pill, TabBar, money } from "@/components/ui";
import { Briefcase, Building, CALC_ICONS, ChevronRight, Clipboard, Grid, Tag, Users } from "@/components/icons";
import { BrandHat, HandlePill } from "@/components/brand";
import InstallPrompt from "@/components/InstallPrompt";
import BackupNudge from "@/components/BackupNudge";
import { PRO } from "@/lib/brand";
import { SPECS } from "@/calculators/specs";
import { useJobs } from "@/lib/jobs";
import { usePrices } from "@/lib/usePrices";
import { jobTotals } from "@/lib/quote";

const calcs = ["drywall", "paint", "concrete", "framing", "roofing"] as const;

export default function Home() {
  const { jobs, loaded } = useJobs();
  const { prices, usingExamples, loaded: pricesLoaded } = usePrices();
  const recent = jobs.slice(0, 3);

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
        {recent.length > 0 && (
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
        )}
        <Link href="/estimator" className="relative overflow-hidden rounded-2xl border-2 border-hat bg-surface p-5 active:bg-surface-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hat text-black"><Grid className="h-7 w-7" /></div>
            <div className="flex-1">
              <div className="display text-[28px] leading-none">Start an estimate</div>
              <div className="mt-1 text-sm text-mute">Any mix of trades, photos, materials, a suggested price and a timeline.</div>
            </div>
            <ChevronRight className="h-5 w-5 text-subtle" />
          </div>
        </Link>

        <section>
          <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">Quick material calculators</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {calcs.map((id) => {
              const Icon = CALC_ICONS[id];
              return (
                <Link key={id} href={`/${id}`} className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold active:bg-surface-2">
                  <Icon className="h-4 w-4 text-hat-ink" />{SPECS[id].title}
                </Link>
              );
            })}
            <Link href="/jobs" className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-dashed border-line px-4 text-sm font-semibold text-mute">
              <Briefcase className="h-4 w-4" />{loaded && jobs.length ? `My jobs (${jobs.length})` : "My jobs"}
            </Link>
          </div>
        </section>

        <Link href="/leads" className="flex items-center gap-3 rounded-2xl border-2 border-hat bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat text-black"><Building className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Open jobs</div>
            <div className="mt-1 text-xs text-mute">New building permits in 18 cities and counties, from NYC to LA. New every day.</div>
          </div>
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <Link href="/bids" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Clipboard className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Bids</div>
            <div className="mt-1 text-xs text-mute">Public jobs to bid on &amp; get bids from other contractors</div>
          </div>
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <Link href="/pros" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Users className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Local pros</div>
            <div className="mt-1 text-xs text-mute">Hire a pro or find subs &amp; referrals near you</div>
          </div>
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <Link href="/prices" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Tag className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Prices</div>
            <div className="mt-1 text-xs text-mute">Your supplier&apos;s price for every material</div>
          </div>
          {pricesLoaded && (usingExamples ? <Pill tone="hat">Sample prices</Pill> : <Pill tone="good">Set</Pill>)}
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <div className="grid gap-3">
          <Link href="/pro" className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
            <span className="w-fit rounded-md bg-hat px-2 py-0.5 text-xs font-extrabold text-black">PRO</span>
            <span>
              <span className="display block text-[20px] leading-none">Go Pro</span>
              <span className="mt-1 block text-xs text-mute">{PRO.freeDuringLaunch ? "Free while we launch: quotes, bids & jobs" : "Quotes, bids & saved jobs"}</span>
            </span>
          </Link>
        </div>

        <Footer />
      </main>
      <TabBar />
    </>
  );
}
