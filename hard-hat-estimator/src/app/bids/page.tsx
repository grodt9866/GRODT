"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useJobs } from "@/lib/jobs";
import { useStored } from "@/lib/storage";
import { localBidSearchUrl, stateFromArea } from "@/lib/bids";
import { FEDERAL, STATE_BOARDS, boardFor } from "@/lib/stateBoards";
import { stateSlug } from "@/lib/stateSlug";
import { Card, Disclaimer, Footer, Label, Page, Pill, SelectField, TabBar, TopBar } from "@/components/ui";
import { Briefcase, Building, ChevronRight, External, Info, Plus, Search, Shield } from "@/components/icons";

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
          <h2 className="display text-[30px] leading-none">Find work. Get bids.</h2>
          <p className="mt-2 font-semibold">Public jobs to bid on in your state, and a fast way to get prices from other contractors on your own jobs.</p>
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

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
          <div className="px-4 pt-4"><Label right={<Pill>Contractors</Pill>}>Public work to bid on</Label></div>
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
