"use client";
import Link from "next/link";
import { Footer, Pill, TabBar, money } from "@/components/ui";
import { Briefcase, CALC_ICONS, ChevronRight, HatMark, Tag } from "@/components/icons";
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
      <header className="flex items-center gap-3 px-5 pb-1 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hat text-black"><HatMark className="h-7 w-7" /></div>
        <div>
          <div className="display text-xl leading-none">Hard Hat <span className="text-hat">Estimator</span></div>
          <div className="mt-0.5 text-xs text-subtle">by Hard Hat Facts</div>
        </div>
      </header>

      <main className="flex flex-col gap-6 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5">
        <h2 className="display px-1 text-[32px] leading-[1.05]">What are we<br />estimating today?</h2>

        <div className="grid grid-cols-2 gap-3">
          {calcs.map((id) => {
            const Icon = CALC_ICONS[id];
            return (
              <Link key={id} href={`/${id}`}
                className="flex min-h-[8.5rem] flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-colors active:border-hat/60 active:bg-surface-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat"><Icon className="h-6 w-6" /></div>
                <div>
                  <div className="display text-[22px] leading-none">{SPECS[id].title}</div>
                  <div className="mt-1.5 text-xs leading-snug text-mute">{SPECS[id].blurb}</div>
                </div>
              </Link>
            );
          })}
          <Link href="/jobs" className="flex min-h-[8.5rem] flex-col justify-between rounded-2xl bg-hat p-4 text-black active:bg-hat-dark">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/10"><Briefcase className="h-6 w-6" /></div>
            <div>
              <div className="display text-[22px] leading-none">My Jobs</div>
              <div className="mt-1.5 text-xs font-medium leading-snug text-black/70">
                {loaded && jobs.length ? `${jobs.length} saved ${jobs.length === 1 ? "job" : "jobs"}` : "Estimates & bids"}
              </div>
            </div>
          </Link>
        </div>

        <Link href="/prices" className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hat/10 text-hat"><Tag className="h-6 w-6" /></div>
          <div className="flex-1">
            <div className="display text-[22px] leading-none">Prices</div>
            <div className="mt-1 text-xs text-mute">Your supplier&apos;s price for every material</div>
          </div>
          {pricesLoaded && (usingExamples ? <Pill tone="hat">Examples</Pill> : <Pill tone="good">Set</Pill>)}
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        {recent.length > 0 && (
          <section>
            <div className="mb-2 flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">Recent jobs</h3>
              <Link href="/jobs" className="text-sm font-medium text-hat">See all</Link>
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
        <Footer />
      </main>
      <TabBar />
    </>
  );
}
