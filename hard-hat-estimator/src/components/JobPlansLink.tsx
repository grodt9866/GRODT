"use client";
import Link from "next/link";
import { useSheets } from "@/lib/plans";
import { Blueprint, ChevronRight } from "./icons";

/** On a job: its plan sheets and takeoff, one tap away. */
export default function JobPlansLink({ jobId }: { jobId: string }) {
  const { sheets, loaded } = useSheets();
  const mine = sheets.filter((s) => s.jobId === jobId && !s.supersededBy);
  const measured = mine.reduce((n, s) => n + s.measures.length, 0);
  return (
    <Link href={`/plans/?job=${encodeURIComponent(jobId)}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 active:bg-surface-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Blueprint className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold">Plans &amp; takeoff</div>
        <div className="truncate text-xs text-subtle">
          {!loaded ? " " : mine.length ? `${mine.length} ${mine.length === 1 ? "sheet" : "sheets"}${measured ? ` · ${measured} measured` : ""}` : "Upload the plan set, measure it, fill in the calculators"}
        </div>
      </div>
      <ChevronRight className="h-4 w-4 text-subtle" />
    </Link>
  );
}
