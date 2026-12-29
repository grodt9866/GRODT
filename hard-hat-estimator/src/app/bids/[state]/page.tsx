import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { localBidSearchUrl } from "@/lib/bids";
import { FEDERAL, STATE_BOARDS } from "@/lib/stateBoards";
import { boardBySlug, stateSlug } from "@/lib/stateSlug";
import { pageMeta } from "@/lib/seo";
import { Card, Disclaimer, Footer, Label, Page, TabBar, TopBar } from "@/components/ui";
import { Building, ChevronRight, External, Info, Search, Shield } from "@/components/icons";

export const dynamicParams = false;
export function generateStaticParams() {
  return STATE_BOARDS.map((b) => ({ state: stateSlug(b) }));
}

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const b = boardBySlug((await params).state);
  if (!b) return {};
  return pageMeta(`bids/${stateSlug(b)}/`, `${b.name} Public Construction Bids & Bid Boards | Hard Hat Estimator`,
    `Where to find public construction jobs to bid on in ${b.name}: the official state bid board, local city, county and school district bids, federal jobs and the ${b.name} contractor license lookup.`);
}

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

export default async function StateBidsPage({ params }: { params: Promise<{ state: string }> }) {
  const board = boardBySlug((await params).state);
  if (!board) notFound();
  return (
    <>
      <TopBar title={`${board.name} bids`} back="/bids/" />
      <Page>
        <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
          <h2 className="display text-[28px] leading-none">Public construction bids in {board.name}</h2>
          <p className="mt-2 font-semibold">The official places {board.name} agencies post jobs, plus where to look for city, county and federal work.</p>
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

        <Card flush>
          <div className="px-4 pt-4"><Label>Where to find {board.name} bids</Label></div>
          <div className="divide-y divide-line border-t border-line">
            <LinkRow href={board.bids} title={board.bidsLabel} detail={board.bidsSearch ? `Search for ${board.name}'s official bid board` : `${board.name} state bids & solicitations`} />
            {board.bids2 && <LinkRow href={board.bids2} title={board.bids2Label || "Construction bids"} detail={`${board.name} construction & road work`} />}
            <LinkRow href={localBidSearchUrl(board.name)} icon={Search} title={`City, county & school district bids in ${board.name}`} detail="Local agencies post their own — search near you" />
            {board.license && <LinkRow href={board.license} icon={Shield} title={`${board.name} contractor license lookup`}
              detail={board.licenseNote ? "Check what's licensed in your state" : "Verify a contractor's license"} />}
            <LinkRow href={FEDERAL.bids} title={FEDERAL.bidsLabel} detail={`Federal jobs, including in ${board.name}`} />
          </div>
          {board.licenseNote && <p className="border-t border-line px-4 py-3 text-xs leading-relaxed text-subtle">{board.licenseNote}</p>}
        </Card>

        <Card>
          <Label>Before you bid</Label>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mute">
            <li>Most {board.name} portals need a free vendor registration before you can download plans or submit a bid.</li>
            <li>Read each solicitation for bonding, insurance, licensing and prevailing-wage rules.</li>
            <li>Price the materials fast with the free calculators, then build your number in a job.</li>
          </ul>
          <Link href="/jobs/" className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-hat font-semibold text-black active:bg-hat-dark">
            Start a job estimate<ChevronRight className="h-5 w-5" />
          </Link>
        </Card>

        <p className="flex gap-2.5 px-1 text-xs leading-relaxed text-subtle">
          <Info className="mt-px h-4 w-4 shrink-0" />
          <span>Links go to official government sites. Hard Hat Facts isn&apos;t affiliated with them.</span>
        </p>
        <nav aria-label="Other states" className="px-1 text-sm">
          <Link href="/bids/" className="font-semibold text-hat-ink underline underline-offset-2">All states</Link>
        </nav>
        <Disclaimer />
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
