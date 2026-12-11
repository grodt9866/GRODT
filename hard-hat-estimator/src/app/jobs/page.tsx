"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { jobsRepo, useJobs, JOB_STATUSES } from "@/lib/jobs";
import { applyBackup, clearAllData, exportBackup, readBackup } from "@/lib/backup";
import { useStored } from "@/lib/storage";
import { downloadBlob } from "@/lib/pdf";
import { usePlan } from "@/lib/pro";
import { useBusiness } from "@/lib/business";
import { usePrices } from "@/lib/usePrices";
import { jobTotals } from "@/lib/quote";
import { Button, Footer, Modal, Page, Pill, TabBar, TextField, TopBar, money, useToast } from "@/components/ui";
import { SharedWithMe } from "@/components/cloud/CloudPanels";
import { Briefcase, Building, ChevronDown, ChevronRight, Download, Plus } from "@/components/icons";

/** Shrink an uploaded logo so it fits comfortably in browser storage. */
function resizeImage(file: File, max = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/png"));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function JobsPage() {
  const router = useRouter();
  const { jobs, loaded } = useJobs();
  const { prices } = usePrices();
  const { canAddJob } = usePlan();
  const [biz, setBiz] = useBusiness();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", client: "", address: "" });
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);
  const [toast, showToast] = useToast();
  const [lastBackup, setLastBackup] = useStored<string>("last-backup", "");
  // "/jobs?new=1" (from the home screen's first step) opens the new job form.
  // "/jobs?new=bids" also lands on the job's bid request once it's made.
  const [thenBids, setThenBids] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("new");
    if (q !== null) { setOpen(true); setThenBids(q === "bids"); }
  }, []);

  const newBtn = (
    <Button size="md" className="mr-1" onClick={() => setOpen(true)}><Plus className="h-5 w-5" />New</Button>
  );

  return (
    <>
      <TopBar title="My Jobs" back={null} action={canAddJob(jobs.filter((j) => !j.diy).length) ? newBtn : undefined} />
      <Page>
        <SharedWithMe />
        {(
          <>
            {loaded && jobs.length === 0 && (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-hat/10 text-hat-ink"><Briefcase className="h-6 w-6" /></div>
                <p className="mt-4 font-semibold">No jobs yet</p>
                <p className="mt-1 text-sm text-mute">Create a job, then add estimates from any calculator to build a bid and send a quote.</p>
                <Button className="mt-5" onClick={() => setOpen(true)}><Plus className="h-5 w-5" />Create a job</Button>
              </div>
            )}
            {jobs.length > 0 && (
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {jobs.map((j) => {
                  const { bid } = jobTotals(j, prices);
                  return (
                    <li key={j.id}>
                      <Link href={`/jobs/view?id=${j.id}`} className="flex items-center gap-3 px-4 py-3.5 active:bg-surface-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-semibold">{j.name}</span>
                            <Pill tone={j.status === "won" || j.status === "paid" ? "good" : j.status === "sent" ? "hat" : "neutral"}>
                              {JOB_STATUSES.find((s) => s.value === (j.status ?? "draft"))!.label}
                            </Pill>
                          </div>
                          <div className="truncate text-sm text-mute">{[j.client, j.address].filter(Boolean).join(" · ") || "No client yet"}</div>
                          {j.status === "sent" && j.priceLock?.at && (() => {
                            const days = Math.floor((Date.now() - Date.parse(j.priceLock.at)) / 86400000);
                            return days >= 3 ? <div className="text-xs font-semibold text-hat-ink">Sent {days} days ago · time to follow up</div> : null;
                          })()}
                        </div>
                        <div className="text-right">
                          <div className="tnum font-semibold">{money(bid.bid)}</div>
                          <div className="text-xs text-subtle">{j.items.length} {j.items.length === 1 ? "item" : "items"}</div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-subtle" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            <details id="business" ref={(el) => { if (el && typeof window !== "undefined" && window.location.hash === "#business" && !el.dataset.opened) { el.dataset.opened = "1"; el.open = true; el.scrollIntoView({ block: "start" }); } }}
              className="group scroll-mt-20 rounded-2xl border border-line bg-surface">
              <summary className="flex min-h-16 cursor-pointer items-center gap-3 px-4">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-surface-2 text-subtle">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {biz.logo ? <img src={biz.logo} alt="" className="max-h-full max-w-full" /> : <Building className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{biz.name || "Business profile"}</div>
                  <div className="text-xs text-subtle">Shown on every quote and bid request you send</div>
                </div>
                <ChevronDown className="h-5 w-5 text-subtle transition group-open:rotate-180" />
              </summary>
              <div className="flex flex-col gap-3 border-t border-line p-4">
                <TextField label="Business name" value={biz.name} onChange={(v) => setBiz({ ...biz, name: v })} />
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="Phone" type="tel" value={biz.phone} onChange={(v) => setBiz({ ...biz, phone: v })} />
                  <TextField label="License #" value={biz.license} onChange={(v) => setBiz({ ...biz, license: v })} />
                  <TextField label="How clients pay you (optional)" multiline value={biz.payInfo ?? ""} onChange={(v) => setBiz({ ...biz, payInfo: v.slice(0, 500) })}
                    placeholder="Zelle to (555) 123-4567, or checks to Smith Drywall LLC" hint="Printed on your quotes and change orders, under the payment terms." />
                </div>
                <TextField label="Email" type="email" value={biz.email} onChange={(v) => setBiz({ ...biz, email: v })} />
                <div>
                  <span className="mb-1.5 block text-[13px] font-medium text-mute">Logo</span>
                  <div className="flex items-center gap-3">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-ink text-xs text-subtle">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {biz.logo ? <img src={biz.logo} alt="Your logo" className="max-h-full max-w-full" /> : "LOGO"}
                    </div>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden"
                      onChange={async (e) => { const f = e.target.files?.[0]; if (f) setBiz({ ...biz, logo: await resizeImage(f) }); }} />
                    <Button size="md" variant="secondary" onClick={() => fileRef.current?.click()}>{biz.logo ? "Replace" : "Upload"}</Button>
                    {biz.logo && <Button size="md" variant="ghost" onClick={() => setBiz({ ...biz, logo: "" })}>Remove</Button>}
                  </div>
                </div>
              </div>
            </details>
            <section id="backup" className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-semibold">Back up your jobs</div>
                <span className="text-xs text-subtle">{lastBackup ? `Last backup ${new Date(lastBackup).toLocaleDateString()}` : "Never backed up"}</span>
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-mute">Jobs live on this device only, so clearing your browser deletes them. Save a backup file every week or two, and keep it private: it holds your clients&apos; names and addresses.</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Button size="md" variant="secondary" onClick={() => {
                  downloadBlob(exportBackup(), `hard-hat-backup-${new Date().toISOString().slice(0, 10)}.json`);
                  setLastBackup(new Date().toISOString());
                }}><Download className="h-5 w-5" />Back up</Button>
                <Button size="md" variant="secondary" onClick={() => backupRef.current?.click()}>Restore</Button>
              </div>
              <input ref={backupRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const b = await readBackup(f);
                  if (!confirm(`Replace what's on this device with this backup (${b.jobs} ${b.jobs === 1 ? "job" : "jobs"})?${b.skipped ? ` ${b.skipped} damaged ${b.skipped === 1 ? "job" : "jobs"} in the file will be left out.` : ""} This can't be undone.`)) return;
                  applyBackup(b.data);
                  showToast("Backup restored");
                } catch (err) { showToast((err as Error).message); }
              }} />
              <button className="mt-3 text-[13px] font-semibold text-bad underline-offset-2 hover:underline" onClick={() => {
                if (confirm("Delete every job, price and setting on this device? Back up first if you might need them. This can't be undone.")) { clearAllData(); location.reload(); }
              }}>Delete all data on this device</button>
            </section>
          </>
        )}
        <Footer />
      </Page>
      <TabBar />
      {toast}

      <Modal open={open} onClose={() => setOpen(false)} title="New job">
        <form className="flex flex-col gap-3" onSubmit={(e) => {
          e.preventDefault();
          if (!form.name.trim()) return;
          const job = jobsRepo.create({ name: form.name.trim(), client: form.client.trim(), address: form.address.trim() });
          setForm({ name: "", client: "", address: "" });
          setOpen(false);
          router.push(`/jobs/view?id=${job.id}${thenBids ? "#bids" : ""}`);
        }}>
          <TextField label="Job name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Smith basement" />
          <TextField label="Client" value={form.client} onChange={(v) => setForm({ ...form, client: v })} placeholder="Jane Smith" />
          <TextField label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} placeholder="123 Main St" />
          <Button type="submit" disabled={!form.name.trim()}>Create job</Button>
        </form>
      </Modal>
    </>
  );
}
