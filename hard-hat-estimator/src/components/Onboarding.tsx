"use client";
import { useEffect, useRef, useState } from "react";
import { Button, SelectField, TextField } from "@/components/ui";
import { Briefcase, Building, Check, ChevronLeft, Users } from "@/components/icons";
import { BrandHat } from "@/components/brand";
import { BASE_PATH } from "@/lib/brand";
import { stateFromArea } from "@/lib/bids";
import { writeJSON } from "@/lib/storage";
import { PROFILE_KEY, ROLES, applyProfile, cityLabel, leadsCityFor, type LeadsCity, type Profile, type Role } from "@/lib/profile";

const ROLE_ICON = { owner: Briefcase, gc: Building, sub: Users } as const;
const OTHER = "other";

/**
 * First-run setup: who you are, then your city. Shown full screen on the home
 * page until it's finished or skipped, and again from "Change" on the home page.
 */
export default function Onboarding({ initial, onClose }: { initial: Profile | null; onClose: () => void }) {
  const [step, setStep] = useState<"role" | "city">("role");
  const [role, setRole] = useState<Role | null>(initial?.role ?? null);
  const [index, setIndex] = useState<Record<string, LeadsCity> | null>(null);
  const [pick, setPick] = useState<string>(initial?.leadsCity ?? (initial?.city ? OTHER : ""));
  const [typed, setTyped] = useState(initial?.leadsCity ? "" : initial?.city ?? "");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/leads/index.json`, { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((all: Record<string, LeadsCity>) => setIndex(Object.fromEntries(Object.entries(all).filter(([, c]) => c.jobs > 0))))
      .catch(() => { setIndex({}); setPick((p) => (p && p !== OTHER ? p : OTHER)); });
  }, []);
  useEffect(() => { heading.current?.focus(); }, [step]);
  // Keep the page behind from scrolling while setup is open.
  useEffect(() => { const b = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = b; }; }, []);

  const ids = Object.keys(index ?? {}).sort((a, b) => index![a].name.localeCompare(index![b].name));
  const listed = pick && pick !== OTHER && index?.[pick] ? pick : "";
  // A typed city that is on the list still gets its open jobs.
  const typedMatch = !listed && index ? leadsCityFor(index, typed) : undefined;
  const city = listed ? cityLabel(index![listed]) : typed.trim().replace(/\s+/g, " ");
  const state = city ? stateFromArea(city) : null;
  const ready = Boolean(listed || (pick === OTHER && state));

  const finish = () => {
    applyProfile({ role, city, leadsCity: listed || typedMatch, at: new Date().toISOString() }, index);
    onClose();
  };
  // First run: remember the skip so setup doesn't come back. From "Change": leave everything as it was.
  const skip = () => {
    if (!initial) writeJSON(PROFILE_KEY, { role: null, city: "", at: new Date().toISOString() } satisfies Profile);
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="setup-title" className="fixed inset-0 z-50 overflow-y-auto bg-ink">
      <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-[calc(env(safe-area-inset-top)+1rem)]">
        <div className="flex h-11 items-center justify-between">
          {step === "city"
            ? <button type="button" onClick={() => setStep("role")} className="-ml-2 flex h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-mute active:bg-surface-2"><ChevronLeft className="h-5 w-5" />Back</button>
            : <BrandHat className="w-10" />}
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-subtle">Step {step === "role" ? 1 : 2} of 2</span>
          <button type="button" onClick={skip} className="flex h-11 items-center rounded-full px-3 text-sm font-semibold text-mute active:bg-surface-2">
            {initial ? "Cancel" : "Skip"}
          </button>
        </div>

        {step === "role" ? (
          <>
            <h2 id="setup-title" ref={heading} tabIndex={-1} className="display mt-4 text-[32px] leading-[1.05] outline-none">Who&apos;s using the app?</h2>
            <p className="mt-1.5 text-sm text-mute">We&apos;ll put what you need up front. You can change this any time from the home screen.</p>
            <div role="radiogroup" aria-label="I am" className="mt-5 flex flex-col gap-3">
              {ROLES.map((r) => {
                const Icon = ROLE_ICON[r.id];
                const on = role === r.id;
                return (
                  <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => { setRole(r.id); setStep("city"); }}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-colors active:bg-surface-2 ${on ? "border-hat bg-surface" : "border-line bg-surface"}`}>
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${on ? "bg-hat text-black" : "bg-hat/10 text-hat-ink"}`}><Icon className="h-6 w-6" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="display block text-[21px] leading-tight">{r.title}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-mute">{r.blurb}</span>
                    </span>
                    {on && <Check className="h-5 w-5 shrink-0 text-hat-ink" />}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <h2 id="setup-title" ref={heading} tabIndex={-1} className="display mt-4 text-[32px] leading-[1.05] outline-none">Where do you work?</h2>
            <p className="mt-1.5 text-sm text-mute">
              {role === "owner" ? "We'll show pros near you and your state's bid boards."
                : role === "gc" ? "We'll show jobs in your city that still need a contractor, and your state's public bids."
                  : "We'll show who just pulled permits in your city, GCs to work under and your state's public bids."}
            </p>
            <div className="mt-5 flex flex-col gap-4">
              {index === null ? <p className="text-sm text-mute">Loading cities…</p> : (
                <SelectField label="City" value={pick} onChange={setPick}
                  options={[
                    ...(pick ? [] : [{ value: "", label: "Pick your city" }]),
                    ...ids.map((id) => ({ value: id, label: cityLabel(index[id]) })),
                    { value: OTHER, label: ids.length ? "Somewhere else (type it)" : "Type your city" },
                  ]} />
              )}
              {pick === OTHER && (
                <TextField label="City and state" value={typed} onChange={setTyped} placeholder="Denver, CO"
                  hint={typed.trim() && !state ? "Add the state, like Denver, CO, or a ZIP code." : "City, ST or a ZIP code."} />
              )}
              {ids.length > 0 && (
                <p className="text-xs leading-relaxed text-subtle">
                  Daily open jobs come from city permit records in the {ids.length} places listed.
                  {pick === OTHER && !typedMatch ? " For other cities you still get local pros and your state's bid boards." : ""}
                </p>
              )}
            </div>
            <div className="mt-auto pt-8">
              <Button onClick={() => finish()} disabled={!ready || !role}>{initial?.role ? "Save" : "Let's go"}</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
