"use client";
import { PRO } from "@/lib/brand";
import { SIGNUP, WAITLIST_TAG } from "@/lib/signup";
import { useStored } from "@/lib/storage";
import EmailSignup from "./EmailSignup";
import { Close } from "./icons";

/** Shown once a quote has gone out: the moment Pro matters most. Dismiss hides it for good on this device. */
export default function WaitlistNudge() {
  const [hidden, setHidden] = useStored<boolean>("waitlist-nudge-hidden", false);
  const [joined] = useStored<string>("signup-waitlist", "");
  // Hide once joined, but not on the day of joining, so the "confirm by email" step stays in view.
  const joinedBefore = Boolean(joined) && joined < new Date().toISOString().slice(0, 10);
  if (!SIGNUP.buttondownUser || PRO.checkoutUrl || hidden || joinedBefore) return null;
  return (
    <section className="relative rounded-2xl border border-hat/50 bg-hat/10 p-4" aria-labelledby="waitlist-nudge">
      <button type="button" onClick={() => setHidden(true)} aria-label="Hide the Pro waitlist"
        className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg text-mute active:bg-surface-2"><Close className="h-5 w-5" /></button>
      <h3 id="waitlist-nudge" className="pr-10 font-bold">Quote sent. Lock in the Pro founder price?</h3>
      <p className="mb-3 mt-1 text-sm text-mute">Logo quotes, change orders and unlimited jobs stay free while we launch. Join the waitlist to keep ${PRO.founderMonthly}/mo or ${PRO.founderYearly}/year for life once paid plans start.</p>
      <EmailSignup kind="waitlist" tags={[WAITLIST_TAG]} cta="Join the Pro waitlist" note="One email to confirm, then only Pro news. Unsubscribe any time." />
    </section>
  );
}
