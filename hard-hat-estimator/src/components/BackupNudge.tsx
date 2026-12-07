"use client";
import Link from "next/link";
import { useStored } from "@/lib/storage";
import { Info } from "./icons";

const DAY = 86_400_000;

/** Jobs live only in this browser. Remind people to back up when they have jobs and no recent backup. */
export default function BackupNudge({ jobCount }: { jobCount: number }) {
  const [lastBackup, , ready] = useStored<string>("last-backup", "");
  const [snoozedAt, setSnoozedAt] = useStored<number>("backup-nudge-snoozed", 0);
  if (!ready || jobCount === 0) return null;
  const age = lastBackup ? Date.now() - new Date(lastBackup).getTime() : Infinity;
  if (age < 14 * DAY || Date.now() - snoozedAt < 7 * DAY) return null;
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-hat/50 bg-hat/10 p-3.5 text-sm">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-hat-ink" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{lastBackup ? "Time for a fresh backup" : "Back up your jobs"}</p>
        <p className="mt-0.5 text-mute">Your jobs are saved only on this device. Clearing the browser, or not opening the app for a while on iPhone, can erase them.</p>
        <div className="mt-2 flex gap-4">
          <Link href="/jobs#backup" className="font-semibold text-hat-ink underline underline-offset-2">Back up now</Link>
          <button type="button" className="text-mute underline underline-offset-2" onClick={() => setSnoozedAt(Date.now())}>Remind me next week</button>
        </div>
      </div>
    </div>
  );
}
