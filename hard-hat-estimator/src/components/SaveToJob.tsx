"use client";
import Link from "next/link";
import { useState } from "react";
import { jobsRepo, useJobs, type JobItem } from "@/lib/jobs";
import { FREE_JOB_LIMIT, usePlan } from "@/lib/pro";
import { Button, Modal, TextField } from "./ui";
import { Briefcase, ChevronRight } from "./icons";

export default function SaveToJob({ open, onClose, onSaved, item }: {
  open: boolean; onClose: () => void; onSaved: (jobName: string) => void; item: Omit<JobItem, "id" | "addedAt">;
}) {
  const { jobs } = useJobs();
  const { canAddJob } = usePlan();
  const roomForNew = canAddJob(jobs.filter((j) => !j.diy).length);
  const [name, setName] = useState("");

  const save = (jobId: string, jobName: string) => {
    if (!jobsRepo.addItem(jobId, item)) { alert(`“${jobName}” was deleted, so nothing was saved. Pick another job or create a new one.`); return; }
    onSaved(jobName);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Save to job">
      {(
        <div className="flex flex-col gap-4">
          <p className="rounded-xl bg-ink px-3 py-2.5 text-sm text-mute">{item.title}</p>
          {jobs.length > 0 && (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {jobs.map((j) => (
                <li key={j.id}>
                  <button onClick={() => save(j.id, j.name)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left active:bg-surface-2">
                    <Briefcase className="h-5 w-5 text-subtle" />
                    <span className="flex-1 truncate font-medium">{j.name}</span>
                    <span className="text-xs text-subtle">{j.items.length} {j.items.length === 1 ? "item" : "items"}</span>
                    <ChevronRight className="h-4 w-4 text-subtle" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {roomForNew ? <form className="flex flex-col gap-3" onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const job = jobsRepo.create({ name: name.trim(), client: "", address: "" });
            save(job.id, job.name);
            setName("");
          }}>
            <TextField label={jobs.length ? "Or start a new job" : "New job name"} value={name} onChange={setName} placeholder="e.g. Smith basement" />
            <Button type="submit" disabled={!name.trim()}>Create job &amp; save</Button>
          </form> : <p className="text-sm text-mute">The free plan keeps {FREE_JOB_LIMIT} jobs at a time. <Link href="/pro" className="font-semibold text-hat-ink underline">See Pro</Link> for unlimited jobs.</p>}
          <Link href="/jobs" className="text-center text-sm text-mute">Go to My Jobs</Link>
        </div>
      )}
    </Modal>
  );
}
