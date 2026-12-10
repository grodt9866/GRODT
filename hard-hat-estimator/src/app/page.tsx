"use client";
import Link from "next/link";
import { Footer, Pill, TabBar, money } from "@/components/ui";
import { Blueprint, Briefcase, Building, CALC_ICONS, ChevronRight, Clipboard, Tag, Users } from "@/components/icons";
import { BrandHat, HandlePill } from "@/components/brand";
import InstallPrompt from "@/components/InstallPrompt";
import BackupNudge from "@/components/BackupNudge";
import { BRAND, PRO } from "@/lib/brand";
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
        <div className="px-1">
          <h2 className="display text-[26px] leading-[1.05]">What are we estimating?</h2>
          <p className="mt-1 text-sm text-mute">Doing it yourself? Pick a project, type in your room and get a shopping list with prices. No sign-up, nothing to install.</p>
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

        <Link href="/plans" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Blueprint className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Plans &amp; takeoff</div>
            <div className="mt-1 text-xs text-mute">Keep each job&apos;s plan sheets, measure them to scale, fill in the calculators</div>
          </div>
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <Link href="/leads" className="flex items-center gap-3 rounded-2xl border-2 border-hat bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat text-black"><Building className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Open jobs</div>
            <div className="mt-1 text-xs text-mute">Plans filed with the city, no contractor yet. NYC, LA, SF &amp; Seattle, new every day.</div>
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

        <Footer />
      </main>
      <TabBar />
    </>
  );
}
