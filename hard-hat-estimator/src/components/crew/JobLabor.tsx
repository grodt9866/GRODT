"use client";
import Link from "next/link";
import { useMemo } from "react";
import type { Job } from "@/lib/jobs";
import { addDays, crewCostPerHour, fmtHours, isApproved, jobLabor, todayYmd } from "@/lib/crew/pay";
import { useCrewSettings, useEntries, useWorkers } from "@/lib/crew/store";
import { Button, Section, money } from "@/components/ui";
import { EntryLog } from "./parts";

/**
 * Job costing from timecards: approved crew hours and cost on this job against the bid's labor,
 * plus the crew's real cost per hour as a grounded labor rate for the bid.
 */
export default function JobLabor({ job, bidLabor, bidHours, laborRate, onUseRate }: {
  job: Job; bidLabor: number; bidHours?: number; laborRate: number; onUseRate: (rate: number) => void;
}) {
  const { entries } = useEntries();
  const { workers } = useWorkers();
  const [settings] = useCrewSettings();
  const actual = useMemo(() => jobLabor(job.id, entries, workers, settings), [job.id, entries, workers, settings]);
  const crewRate = useMemo(() => crewCostPerHour(entries, workers, settings, addDays(todayYmd(), -90)), [entries, workers, settings]);
  const logs = entries.filter((e) => e.jobId === job.id && isApproved(e)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (!workers.length && !actual.hours) return null;

  const used = bidLabor > 0 ? actual.cost / bidLabor : 0;
  const canSetRate = crewRate !== null && !job.priceLock && Math.abs(crewRate - laborRate) >= 0.01;
  return (
    <Section title="Crew labor (from timecards)" summary={actual.hours ? money(actual.cost) : "None yet"} defaultOpen={actual.hours > 0}>
      <div className="flex flex-col gap-3 text-sm">
        {actual.hours > 0 ? (
          <>
            <div className="flex justify-between"><span className="text-mute">Approved crew time</span><span className="tnum font-semibold">{fmtHours(actual.hours)}{bidHours ? ` of ${fmtHours(bidHours)} bid` : ""}</span></div>
            {actual.otHours > 0 && <div className="flex justify-between"><span className="text-mute">Of that, overtime</span><span className="tnum font-semibold">{fmtHours(actual.otHours)}</span></div>}
            <div className="flex justify-between"><span className="text-mute">Labor cost so far</span><span className="tnum font-semibold">{money(actual.cost)}{bidLabor > 0 ? ` of ${money(bidLabor)} bid` : ""}</span></div>
            {bidLabor > 0 && (
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${Math.round(used * 100)}% of bid labor used`}>
                  <div className={`h-full ${used > 1 ? "bg-bad" : used > 0.85 ? "bg-hat" : "bg-good"}`} style={{ width: `${Math.min(100, used * 100)}%` }} />
                </div>
                <p className={`mt-1 text-xs font-semibold ${used > 1 ? "text-bad" : "text-subtle"}`}>{used > 1 ? `Over the bid's labor by ${money(actual.cost - bidLabor)}` : `${Math.round(used * 100)}% of the bid's labor used · ${money(bidLabor - actual.cost)} left`}</p>
              </div>
            )}
            {actual.pendingHours > 0 && <p className="text-xs text-subtle">{fmtHours(actual.pendingHours)} more waiting for your approval.</p>}
          </>
        ) : <p className="text-mute">No approved crew time on this job yet. When your crew logs days against it and you approve them, the hours and cost show up here.</p>}

        {crewRate !== null && (
          <div className="rounded-xl bg-surface-2 p-3">
            <p>Your employees really cost <span className="tnum font-semibold">{money(crewRate)}/hr</span> (last 90 days, overtime and {settings.burdenPct}% employer cost included).</p>
            {canSetRate && <Button size="md" variant="secondary" className="mt-2 w-full" onClick={() => onUseRate(crewRate)}>Use {money(crewRate)}/hr as this bid&apos;s labor rate</Button>}
          </div>
        )}

        {logs.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-line pt-3">
            <div className="text-xs font-semibold uppercase tracking-[0.06em] text-mute">Latest daily logs</div>
            {logs.map((e) => <EntryLog key={e.id} e={{ ...e, workDone: e.workDone, accomplished: e.accomplished }} jobName={`${workers.find((w) => w.id === e.workerId)?.name ?? e.workerName}`} />)}
          </div>
        )}
        <Link href="/crew" className="font-semibold text-hat-ink underline underline-offset-2">Open Crew: timecards and pay</Link>
      </div>
    </Section>
  );
}
