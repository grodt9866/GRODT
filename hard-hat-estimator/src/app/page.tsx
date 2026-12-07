import Link from "next/link";
import { Footer } from "@/components/ui";
import { Icons } from "@/components/icons";
import { SPECS } from "@/calculators/specs";

const calcs = ["drywall", "paint", "concrete", "framing", "roofing"] as const;

export default function Home() {
  return (
    <>
      <div className="hazard h-2 pt-[env(safe-area-inset-top)]" />
      <header className="flex items-center gap-3 px-4 pb-2 pt-6">
        <div className="h-14 w-14 text-hat">{Icons.hat}</div>
        <div>
          <h1 className="text-4xl leading-none">Hard Hat <span className="text-hat">Estimator</span></h1>
          <p className="text-sm text-mute">Materials, costs and bids — on the jobsite.</p>
        </div>
      </header>
      <main className="grid grid-cols-2 gap-3 p-3">
        {calcs.map((id, i) => (
          <Link key={id} href={`/${id}`}
            className={`flex min-h-36 flex-col justify-between rounded-2xl border-2 border-line bg-panel p-4 active:border-hat active:bg-line ${i === 0 ? "col-span-2" : ""}`}>
            <div className="h-12 w-12 text-hat">{Icons[id]}</div>
            <div>
              <div className="display text-3xl leading-none">{SPECS[id].title}</div>
              <div className="mt-1 text-sm text-mute">{SPECS[id].blurb}</div>
            </div>
          </Link>
        ))}
        <Link href="/jobs" className="col-span-2 flex min-h-28 flex-col justify-between rounded-2xl bg-hat p-4 text-black active:bg-hat-dark">
          <div className="h-12 w-12">{Icons.jobs}</div>
          <div>
            <div className="display text-3xl leading-none">My Jobs</div>
            <div className="mt-1 text-sm font-medium">Saved estimates &amp; bids</div>
          </div>
        </Link>
        <Link href="/prices" className="col-span-2 flex min-h-20 items-center gap-4 rounded-2xl border-2 border-hat p-4 active:bg-line">
          <div className="h-10 w-10 text-hat">{Icons.prices}</div>
          <div>
            <div className="display text-3xl leading-none">Prices</div>
            <div className="text-sm text-mute">Your supplier&apos;s price for every material</div>
          </div>
        </Link>
      </main>
      <Footer />
    </>
  );
}
