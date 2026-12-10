"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Button, Card, Page, Pill, SelectField, TabBar, TopBar, useToast } from "@/components/ui";
import { Blueprint, ChevronRight, Search, Upload } from "@/components/icons";
import SheetThumb from "@/components/SheetThumb";
import { useJobs } from "@/lib/jobs";
import { mb, storageUse, useSheets } from "@/lib/plans";
import { addPlanFiles } from "@/lib/planUpload";
import { groupByDiscipline, type Sheet } from "@/lib/sheets";

const NO_JOB = "none";
const ALL = "all";

function PlanRoom() {
  const params = useSearchParams();
  const router = useRouter();
  const { jobs } = useJobs();
  const { sheets, loaded } = useSheets();
  const filter = params.get("job") ?? ALL;
  const [query, setQuery] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [busy, setBusy] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]);
  const [use, setUse] = useState<{ used: number; quota: number } | null>(null);
  const [toast, showToast] = useToast();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { storageUse().then(setUse); }, [sheets.length]);

  const jobIds = useMemo(() => new Set(jobs.map((j) => j.id)), [jobs]);
  // A sheet whose job was deleted shows under "Not in a job".
  const jobOf = (s: Sheet) => (s.jobId && jobIds.has(s.jobId) ? s.jobId : NO_JOB);
  const inScope = sheets.filter((s) => filter === ALL || jobOf(s) === filter);
  const q = query.trim().toLowerCase();
  const shown = inScope.filter((s) => (showOld || !s.supersededBy) && (!q || `${s.number} ${s.title} ${s.discipline}`.toLowerCase().includes(q)));
  const oldCount = inScope.filter((s) => s.supersededBy).length;
  const job = jobs.find((j) => j.id === filter);

  const setFilter = (v: string) => router.replace(v === ALL ? "/plans/" : `/plans/?job=${encodeURIComponent(v)}`);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setSkipped([]);
    setBusy("Getting started…");
    try {
      const r = await addPlanFiles([...files], filter !== ALL && filter !== NO_JOB ? filter : undefined, setBusy);
      setSkipped(r.skipped);
      const parts = [];
      if (r.added.length) parts.push(`${r.added.length} ${r.added.length === 1 ? "sheet" : "sheets"} added`);
      if (r.revised.length) parts.push(`${r.revised.length} updated to a new revision (old ones kept in history)`);
      if (parts.length) showToast(parts.join(", "));
    } finally {
      setBusy("");
      if (input.current) input.current.value = "";
    }
  };

  const jobOptions = [
    { value: ALL, label: "All plans" },
    ...jobs.map((j) => ({ value: j.id, label: j.name })),
    { value: NO_JOB, label: "Not in a job" },
  ];

  return (
    <>
      <TopBar title="Plans" back={job ? `/jobs/view?id=${job.id}` : "/"} />
      <Page>
        <p className="px-1 text-sm text-mute">
          Keep each job&apos;s plan set in one place. Upload the PDF set or photos of the plans, then open a sheet to measure it to scale and send the numbers to a calculator.
        </p>
        {jobs.length > 0 && <SelectField label="Job" value={jobOptions.some((o) => o.value === filter) ? filter : ALL} options={jobOptions} onChange={setFilter} />}

        <input ref={input} type="file" accept="application/pdf,.pdf,image/png,image/jpeg,image/webp" multiple className="hidden"
          onChange={(e) => upload(e.target.files)} />
        <Button onClick={() => input.current?.click()} disabled={!!busy}>
          <Upload className="h-5 w-5" />{busy ? "Adding plans…" : `Upload plans${job ? ` to ${job.name}` : ""}`}
        </Button>
        {busy && <p role="status" className="px-1 text-sm text-mute">{busy}</p>}
        {skipped.length > 0 && (
          <Card className="border-bad/40">
            <p className="text-sm font-semibold">Some files weren&apos;t added</p>
            <ul className="mt-1 list-disc pl-5 text-sm text-mute">{skipped.map((s) => <li key={s}>{s}</li>)}</ul>
          </Card>
        )}

        {loaded && inScope.length === 0 && !busy && (
          <div className="rounded-2xl border-2 border-dashed border-line p-6 text-center">
            <Blueprint className="mx-auto h-10 w-10 text-subtle" />
            <p className="mt-3 font-semibold">No plans {job ? `for ${job.name} ` : ""}yet</p>
            <p className="mt-1 text-sm text-mute">
              A PDF plan set becomes one sheet per page, named from its title block (A-101, S-201…). Upload a newer set later and changed sheets become a new revision.
            </p>
          </div>
        )}

        {inScope.length > 0 && (
          <>
            <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-ink px-3">
              <Search className="h-5 w-5 text-subtle" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a sheet: A-101, roof, electrical…" aria-label="Find a sheet"
                className="w-full bg-transparent text-base outline-none placeholder:text-subtle" />
            </label>
            {oldCount > 0 && (
              <label className="flex items-center gap-2 px-1 text-sm text-mute">
                <input type="checkbox" checked={showOld} onChange={(e) => setShowOld(e.target.checked)} className="h-4 w-4 accent-[var(--color-hat)]" />
                Show {oldCount} older {oldCount === 1 ? "revision" : "revisions"}
              </label>
            )}
            {groupByDiscipline(shown).map((g) => (
              <section key={g.discipline}>
                <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">{g.discipline} · {g.sheets.length}</h2>
                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                  {g.sheets.map((s) => (
                    <li key={s.id}>
                      <Link href={`/plans/sheet/?id=${s.id}`} className="flex items-center gap-3 px-3 py-2.5 active:bg-surface-2">
                        <SheetThumb id={s.id} className="h-14 w-20 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold">{s.number}</span>
                            <span className="shrink-0 text-xs text-subtle">Rev {s.revision}</span>
                            {s.supersededBy && <Pill>Old</Pill>}
                          </div>
                          <div className="truncate text-sm text-mute">{s.title || s.fileName}</div>
                          <div className="flex gap-2 text-xs text-subtle">
                            {filter === ALL && s.jobId && jobIds.has(s.jobId) && <span className="truncate">{jobs.find((j) => j.id === s.jobId)?.name}</span>}
                            {s.measures.length > 0 && <span>{s.measures.length} takeoff {s.measures.length === 1 ? "item" : "items"}</span>}
                            {!s.scale && <span>No scale set</span>}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-subtle" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {shown.length === 0 && <p className="px-1 text-sm text-mute">No sheets match &ldquo;{query}&rdquo;.</p>}
          </>
        )}

        <p className="px-1 text-xs text-subtle">
          Plans stay on this device and are never uploaded. Backups include sheet names and takeoffs, not the plan files, so keep the originals.
          {use && ` Using ${mb(use.used)} of about ${mb(use.quota)} this browser allows.`}
        </p>
      </Page>
      {toast}
      <TabBar />
    </>
  );
}

export default function PlansPage() {
  return <Suspense fallback={<TopBar title="Plans" />}><PlanRoom /></Suspense>;
}
