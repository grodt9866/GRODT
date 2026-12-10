"use client";
import { useEffect, useState } from "react";
import type { LeadCity } from "@/lib/leadCities";
import { LEAD_TRADES, SIGNUP, alertTags, feedPath, type LeadTrade } from "@/lib/signup";
import EmailSignup from "./EmailSignup";
import { Mail } from "./icons";

const TRADES = Object.keys(LEAD_TRADES) as LeadTrade[];
const chip = (on: boolean) => `inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-semibold transition-colors ${on ? "border-hat bg-hat text-black" : "border-line bg-surface-2 text-mute active:bg-line"}`;

/** "Email me new leads" for the city on screen, by trade. Falls back to feed links until email alerts are set up. */
export default function LeadAlerts({ city, trade }: { city: LeadCity; trade: string }) {
  const [picked, setPicked] = useState<LeadTrade[]>([]);
  // Start from the trade filter on screen (and again when the filter or city changes).
  useEffect(() => setPicked(trade !== "all" && trade in LEAD_TRADES ? [trade as LeadTrade] : []), [trade, city.id]);
  const toggle = (t: LeadTrade) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const feeds = (
    <p className="text-xs leading-relaxed text-subtle">
      Or follow a feed in any news reader or RSS-to-email app:{" "}
      <a className="underline" href={feedPath(city.id)}>all trades</a>
      {TRADES.map((t) => <span key={t}>, <a className="underline" href={feedPath(city.id, t)}>{LEAD_TRADES[t].toLowerCase()}</a></span>)}.
    </p>
  );

  return (
    <section className="rounded-2xl border border-line bg-surface p-4" aria-labelledby="lead-alerts">
      <h3 id="lead-alerts" className="flex items-center gap-2 font-bold"><Mail className="h-5 w-5 text-hat-ink" />Get new {city.name} leads by email</h3>
      {SIGNUP.buttondownUser && SIGNUP.tagging ? (
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-sm text-mute">Pick your trades. You get one short email a day for each, only on days the city logs new filings, biggest jobs first.</p>
          <EmailSignup kind={`alerts-${city.id}`} tags={alertTags(city.id, picked)} cta={`Email me new ${city.name} leads`} valid={picked.length > 0}
            note={<>Free. One email to confirm, and every alert has an unsubscribe link. Your address and picks go to Buttondown, our email service.</>}>
            <fieldset>
              <legend className="mb-1.5 block text-[13px] font-medium text-mute">Trades</legend>
              <div className="flex flex-wrap gap-2">
                {TRADES.map((t) => (
                  <button key={t} type="button" aria-pressed={picked.includes(t)} onClick={() => toggle(t)} className={chip(picked.includes(t))}>{LEAD_TRADES[t]}</button>
                ))}
              </div>
              {!picked.length && <p className="mt-1.5 text-xs text-subtle">Pick at least one trade.</p>}
            </fieldset>
          </EmailSignup>
          {feeds}
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-2">
          <p className="text-sm text-mute">Daily email alerts by trade are coming soon. New jobs are already in these feeds every morning.</p>
          {feeds}
        </div>
      )}
    </section>
  );
}
