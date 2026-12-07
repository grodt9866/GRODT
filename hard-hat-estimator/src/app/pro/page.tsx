"use client";
import { BRAND, PRO } from "@/lib/brand";
import { Button, Card, Footer, Label, Page, TabBar, TopBar } from "@/components/ui";
import { Check } from "@/components/icons";

const FREE = ["All 5 calculators", "What-to-buy lists with your prices", "Editable rules of thumb", "Share estimate images & links"];
const PRO_FEATURES = ["Unlimited saved jobs", "Bid builder: overhead, markup, margin", "Branded PDF quotes with your logo", "Deposits, signature lines, job status", "Backup & restore", "Coming next: cloud sync, e-signature, more trades"];

export default function ProPage() {
  const cta = PRO.checkoutUrl ? (
    <a href={PRO.checkoutUrl} target="_blank" rel="noopener"><Button className="w-full">Upgrade to Pro</Button></a>
  ) : (
    <a href={BRAND.socials.instagramDm} target="_blank" rel="noopener"><Button className="w-full">DM “PRO” on Instagram</Button></a>
  );
  return (
    <>
      <TopBar title="Pro" />
      <Page>
        <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
          <span className="rounded-md bg-[#111] px-2 py-0.5 text-[11px] font-extrabold text-hat">HARD HAT PRO</span>
          <h2 className="display mt-3 text-[36px] leading-none">Bid it. Send it. Win it.</h2>
          <p className="mt-2 font-semibold">Turn any estimate into a professional quote your client can sign.</p>
          {PRO.freeDuringLaunch && <p className="mt-3 inline-block rounded-full bg-[#111] px-3 py-1 text-sm font-extrabold text-hat">Everything is free during launch</p>}
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

        <Card>
          <div className="flex items-end justify-between">
            <div>
              <div className="display tnum text-[40px] leading-none">${PRO.monthly}<span className="text-lg text-mute"> /mo</span></div>
              <div className="mt-1 text-sm text-mute">or ${PRO.yearly}/year — save {Math.round((1 - PRO.yearly / (PRO.monthly * 12)) * 100)}%</div>
            </div>
            <span className="rounded-full bg-hat/15 px-2.5 py-1 text-xs font-bold text-hat-ink">Founder price</span>
          </div>
          <div className="mt-4">{cta}</div>
          {!PRO.checkoutUrl && <p className="mt-2 text-center text-xs text-subtle">Send us a DM to lock in the founder price before Pro launches.</p>}
        </Card>

        <Card>
          <Label>Free forever</Label>
          <ul className="space-y-2">{FREE.map((f) => <li key={f} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-hat-ink" />{f}</li>)}</ul>
        </Card>
        <Card>
          <Label>Pro</Label>
          <ul className="space-y-2">{PRO_FEATURES.map((f) => <li key={f} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-hat-ink" />{f}</li>)}</ul>
        </Card>
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
