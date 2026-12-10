"use client";
import Link from "next/link";
import { BRAND, PRO } from "@/lib/brand";
import { FREE_JOB_LIMIT } from "@/lib/pro";
import { Button, Card, Footer, Label, Page, TabBar, TopBar } from "@/components/ui";
import { Check } from "@/components/icons";
import EmailSignup from "@/components/EmailSignup";
import { SIGNUP, WAITLIST_TAG } from "@/lib/signup";

const FREE = ["All calculators with shopping lists you can copy", "Your own material prices and a regional adjust", "Do-it-yourself jobs with your materials cost", `Up to ${FREE_JOB_LIMIT} contractor jobs at a time`, "PDF quotes (with a small Hard Hat Estimator footer)", "Every download: quotes, materials and price lists", "Public bid boards for every state and the Local Pros directory"];
const PRO_FEATURES = ["Open jobs: plans filed with no contractor yet in NYC, LA, SF and Seattle, new every day", "Unlimited jobs, and copy a job to start the next one", "Quotes with your logo and no footer", "Change orders and payment schedules", "Crew labor and subs at cost in the bid", "Import your price list from a spreadsheet", "Coming with accounts: cloud backup, follow-up reminders, client e-sign and online payment"];

export default function ProPage() {
  const launch = PRO.freeDuringLaunch;
  return (
    <>
      <TopBar title="Pro" />
      <Page>
        <section className="relative overflow-hidden rounded-2xl bg-hat p-5 pb-8 text-[#111]">
          <span className="rounded-md bg-[#111] px-2 py-0.5 text-xs font-extrabold text-hat">HARD HAT PRO</span>
          <h2 className="display mt-3 text-[36px] leading-none">Bid it. Send it. Win it.</h2>
          <p className="mt-2 font-semibold">Turn any estimate into a professional quote your client can sign.</p>
          <div className="hazard absolute inset-x-0 bottom-0 h-3" />
        </section>

        {launch && (
          <Card className="border-hat">
            <p className="text-lg font-bold">Every Pro feature is free while we launch.</p>
            <p className="mt-1 text-[15px] text-mute">Nothing to pay and no card needed — just use it. Free features stay free for good, and jobs you save now stay yours.</p>
            <Link href="/jobs" className="mt-4 block"><Button className="w-full">Start a job</Button></Link>
          </Card>
        )}

        <section className="rounded-2xl border-2 border-hat bg-[#111] p-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.08em] text-hat">{launch ? "Join before launch" : "Pro"}</div>
              <div className="display tnum mt-1 text-[40px] leading-none">${PRO.founderMonthly}<span className="text-xl text-white"> /mo</span></div>
              <div className="mt-1 text-sm text-white/75">or ${PRO.founderYearly}/year, for life if you join before launch. Regular price ${PRO.monthly}/mo or ${PRO.yearly}/year.</div>
            </div>
            <span className="rounded-full bg-hat px-2.5 py-1 text-xs font-extrabold text-black">Founder price</span>
          </div>
          <ul className="mt-4 space-y-2">{PRO_FEATURES.map((f) => <li key={f} className="flex gap-2.5 text-[15px]"><Check className="h-5 w-5 shrink-0 text-hat" />{f}</li>)}</ul>
          <div className="mt-5">
            {PRO.checkoutUrl ? (
              <a href={PRO.checkoutUrl} target="_blank" rel="noopener"><Button className="w-full">Upgrade to Pro</Button></a>
            ) : SIGNUP.buttondownUser ? (
              <a href="#waitlist"><Button className="w-full">Lock ${PRO.founderMonthly}/mo with your email</Button></a>
            ) : (
              <a href={BRAND.socials.instagramDm} target="_blank" rel="noopener"><Button className="w-full">DM us to lock ${PRO.founderMonthly}/mo</Button></a>
            )}
          </div>
          {!PRO.checkoutUrl && (SIGNUP.buttondownUser
            ? <p className="mt-2 text-center text-xs text-white/70">No payment now. Rather message us? <a href={BRAND.socials.instagramDm} target="_blank" rel="noopener" className="font-semibold text-hat underline underline-offset-2">DM “PRO” to {BRAND.handle}</a> and we&apos;ll hold the same price.</p>
            : <p className="mt-2 text-center text-xs text-white/70">Opens an Instagram DM to {BRAND.handle}. Send “PRO” and we&apos;ll hold this price for you. No payment now, and we&apos;ll message you before paid plans start. Cancel any time once they do.</p>)}
        </section>

        {!PRO.checkoutUrl && SIGNUP.buttondownUser && (
          <Card id="waitlist">
            <Label>Pro waitlist</Label>
            <p className="mb-3 text-[15px] text-mute">Join with your email to keep ${PRO.founderMonthly}/mo or ${PRO.founderYearly}/year for life. We&apos;ll email you before paid plans start, and nothing is charged until you choose to upgrade.</p>
            <EmailSignup kind="waitlist" tags={[WAITLIST_TAG]} cta="Join the Pro waitlist"
              note={<>You&apos;ll get one email to confirm, then only Pro news. Unsubscribe from any email. Your address goes to Buttondown, our email service. <Link href="/privacy" className="underline">Privacy</Link></>} />
          </Card>
        )}

        <Card>
          <Label>Free forever</Label>
          <ul className="space-y-2">{FREE.map((f) => <li key={f} className="flex gap-2.5"><Check className="h-5 w-5 shrink-0 text-hat-ink" />{f}</li>)}</ul>
        </Card>
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
