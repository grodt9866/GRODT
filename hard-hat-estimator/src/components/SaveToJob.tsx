"use client";
import Link from "next/link";
import { useState } from "react";
import { jobsRepo, useJobs, type JobItem } from "@/lib/jobs";
import { usePlan } from "@/lib/pro";
import { Button, Modal, TextField } from "./ui";
import ProGate from "./ProGate";

export default function SaveToJob({ open, onClose, onSaved, item }: {
  open: boolean; onClose: () => void; onSaved: (jobName: string) => void; item: Omit<JobItem, "id" | "addedAt">;
}) {
  const { jobs } = useJobs();
  const { can } = usePlan();
  const [name, setName] = useState("");

  const save = (jobId: string, jobName: string) => {
    jobsRepo.addItem(jobId, item);
    onSaved(jobName);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Save to job">
      {!can("saveJobs") ? (
        <ProGate feature="Saved jobs" />
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-mute">{item.title}</p>
          {jobs.map((j) => (
            <button key={j.id} onClick={() => save(j.id, j.name)}
              className="flex min-h-14 items-center justify-between rounded-xl border-2 border-line px-4 text-left active:border-hat">
              <span className="font-semibold">{j.name}</span>
              <span className="text-sm text-mute">{j.items.length} items</span>
            </button>
          ))}
          <form className="mt-2 flex flex-col gap-3 border-t border-line pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              const job = jobsRepo.create({ name: name.trim(), client: "", address: "" });
              save(job.id, job.name);
              setName("");
            }}>
            <TextField label="Or start a new job" value={name} onChange={setName} placeholder="e.g. Smith basement" />
            <Button type="submit" disabled={!name.trim()}>Create job &amp; save</Button>
          </form>
          <Link href="/jobs" className="py-2 text-center text-sm text-hat underline">Go to My Jobs</Link>
        </div>
      )}
    </Modal>
  );
}
