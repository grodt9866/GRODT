"use client";
import { useState } from "react";
import type { BusinessInfo } from "@/lib/business";
import { DEFAULT_VALID_DAYS, type DurationUnit, type Job } from "@/lib/jobs";
import { COMMON_EXCLUSIONS, exclusionList, formatDay, todayYmd, toggleExclusion } from "@/lib/quote";
import { NumberField, Segmented, TextField } from "./ui";
import { Check, Info, Plus } from "./icons";

/**
 * When the work happens and what the price leaves out: start date, duration, how long the quote
 * is good for, and exclusions. Shared by the quick quote and the full Quote tab.
 */
export default function QuoteTerms({ job, onChange, business, onBusinessChange, permitsPriced }: {
  job: Job;
  onChange: (patch: Partial<Job>) => void;
  business: BusinessInfo;
  onBusinessChange: (b: BusinessInfo) => void;
  /** The bid has a permits cost, so excluding permits would contradict it. */
  permitsPriced: boolean;
}) {
  const [draft, setDraft] = useState<{ duration?: string; valid?: string }>({});
  const list = exclusionList(job.exclusions);
  const has = (item: string) => list.some((l) => l.toLowerCase() === item.toLowerCase());
  const pastStart = Boolean(job.startDate && formatDay(job.startDate) && job.startDate < todayYmd());
  const savedStandard = exclusionList(business.exclusions).join("\n");
  const permitClash = permitsPriced && list.some((l) => /^permits?\b/i.test(l));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="mb-2 text-[13px] font-semibold text-fg">When</div>
        <div className="flex flex-col gap-3">
          <TextField label="Estimated start date" type="date" value={job.startDate ?? ""}
            onChange={(v) => onChange({ startDate: v || undefined })}
            hint={job.startDate ? undefined : "Leave blank and the quote says “to be scheduled on acceptance”."} />
          {pastStart && <p role="alert" className="-mt-1 text-xs font-semibold text-bad">That date has already passed.</p>}
          <div className="grid grid-cols-[1fr_auto] items-end gap-3">
            <NumberField label="How long the work takes" value={draft.duration ?? (job.duration ? String(job.duration) : "")}
              onChange={(v) => {
                setDraft((d) => ({ ...d, duration: v }));
                const n = parseFloat(v);
                onChange({ duration: Number.isFinite(n) && n > 0 ? Math.min(n, 999) : undefined });
              }}
              onBlur={() => setDraft((d) => ({ ...d, duration: undefined }))} />
            <div className="w-44">
              <Segmented label="Unit" value={job.durationUnit ?? "days"} onChange={(v: DurationUnit) => onChange({ durationUnit: v })}
                options={[{ value: "days", label: "Days" }, { value: "weeks", label: "Weeks" }]} />
            </div>
          </div>
          <NumberField label="Quote good for" unit="days" placeholder={String(DEFAULT_VALID_DAYS)}
            value={draft.valid ?? (job.validDays ? String(job.validDays) : "")}
            onChange={(v) => {
              setDraft((d) => ({ ...d, valid: v }));
              const n = Math.round(parseFloat(v));
              onChange({ validDays: Number.isFinite(n) && n >= 1 ? Math.min(n, 365) : undefined });
            }}
            onBlur={() => setDraft((d) => ({ ...d, valid: undefined }))}
            hint="Prices can change after this. 30 days if left blank." />
        </div>
      </div>

      <div>
        <div className="mb-1 text-[13px] font-semibold text-fg">Not included in the price</div>
        <p className="mb-2 text-xs leading-relaxed text-subtle">Listing what you&apos;re not doing heads off arguments later. Tap to add or remove.</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {COMMON_EXCLUSIONS.map((e) => {
            const on = has(e);
            return (
              <button key={e} type="button" aria-pressed={on} onClick={() => onChange({ exclusions: toggleExclusion(job.exclusions, e) })}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-sm font-medium ${on ? "border-hat bg-hat/15 text-fg" : "border-line bg-surface-2 text-mute"}`}>
                {on ? <Check className="h-4 w-4 shrink-0 text-hat-ink" /> : <Plus className="h-4 w-4 shrink-0" />}{e}
              </button>
            );
          })}
        </div>
        <TextField label="Exclusions (one per line)" multiline value={job.exclusions ?? ""} placeholder={"e.g. Trim and baseboard\nAppliance hookup"}
          onChange={(v) => onChange({ exclusions: v })} />
        {permitClash && (
          <p role="alert" className="mt-2 flex gap-2 text-xs font-semibold text-bad">
            <Info className="h-4 w-4 shrink-0" />Your price includes a permits cost, but permits are listed as not included.
          </p>
        )}
        {list.length > 0 && list.join("\n") !== savedStandard && (
          <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-hat-ink underline underline-offset-2"
            onClick={() => onBusinessChange({ ...business, exclusions: list.join("\n") })}>
            Start every new job with this list
          </button>
        )}
        {list.length > 0 && list.join("\n") === savedStandard && (
          <p className="mt-2 text-xs text-subtle">This is your standard list. New jobs start with it.</p>
        )}
      </div>
    </div>
  );
}
