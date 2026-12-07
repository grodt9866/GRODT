"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { jobsRepo, useJobs } from "@/lib/jobs";
import { usePlan } from "@/lib/pro";
import { useBusiness } from "@/lib/business";
import { Button, Card, Footer, SectionTitle, TextField, TopBar } from "@/components/ui";
import ProGate from "@/components/ProGate";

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
  const { jobs, loaded } = useJobs();
  const { can } = usePlan();
  const [biz, setBiz] = useBusiness();
  const [form, setForm] = useState({ name: "", client: "", address: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  if (!can("saveJobs")) {
    return (<><TopBar title="My Jobs" /><main className="p-3"><ProGate feature="Saved jobs" /></main><Footer /></>);
  }

  return (
    <>
      <TopBar title="My Jobs" />
      <main className="flex flex-col gap-4 p-3">
        <Card>
          <SectionTitle>New job</SectionTitle>
          <form className="flex flex-col gap-3" onSubmit={(e) => {
            e.preventDefault();
            if (!form.name.trim()) return;
            jobsRepo.create({ name: form.name.trim(), client: form.client.trim(), address: form.address.trim() });
            setForm({ name: "", client: "", address: "" });
          }}>
            <TextField label="Job name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Smith basement" />
            <TextField label="Client" value={form.client} onChange={(v) => setForm({ ...form, client: v })} placeholder="Jane Smith" />
            <TextField label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} placeholder="123 Main St" />
            <Button type="submit" disabled={!form.name.trim()}>Create job</Button>
          </form>
        </Card>

        <section className="flex flex-col gap-3">
          {loaded && jobs.length === 0 && <p className="px-1 text-mute">No jobs yet. Create one above, or tap “Save to job” on any calculator.</p>}
          {jobs.map((j) => (
            <Link key={j.id} href={`/jobs/view?id=${j.id}`}
              className="flex min-h-20 items-center justify-between rounded-2xl border-2 border-line bg-panel p-4 active:border-hat">
              <div>
                <div className="display text-2xl leading-tight">{j.name}</div>
                <div className="text-sm text-mute">{[j.client, j.address].filter(Boolean).join(" · ") || "No client yet"}</div>
              </div>
              <div className="text-right text-sm text-mute">{j.items.length} items<div className="text-2xl text-hat">›</div></div>
            </Link>
          ))}
        </section>

        <details className="group rounded-2xl border border-line bg-panel">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between px-4">
            <span className="display text-xl text-hat">My business (for quotes)</span>
            <span className="text-2xl text-mute transition group-open:rotate-90">›</span>
          </summary>
          <div className="flex flex-col gap-3 px-4 pb-4">
            <TextField label="Business name" value={biz.name} onChange={(v) => setBiz({ ...biz, name: v })} />
            <TextField label="Phone" value={biz.phone} onChange={(v) => setBiz({ ...biz, phone: v })} />
            <TextField label="Email" value={biz.email} onChange={(v) => setBiz({ ...biz, email: v })} />
            <TextField label="License #" value={biz.license} onChange={(v) => setBiz({ ...biz, license: v })} />
            <div>
              <span className="mb-1 block text-sm font-medium text-mute">Logo (optional)</span>
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-line text-xs text-mute">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {biz.logo ? <img src={biz.logo} alt="Your logo" className="max-h-full max-w-full" /> : "YOUR LOGO"}
                </div>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setBiz({ ...biz, logo: await resizeImage(f) });
                  }} />
                <Button variant="ghost" onClick={() => fileRef.current?.click()}>Upload</Button>
                {biz.logo && <button className="text-sm text-mute underline" onClick={() => setBiz({ ...biz, logo: "" })}>Remove</button>}
              </div>
            </div>
          </div>
        </details>
        <p className="px-1 text-xs text-mute">Jobs are saved on this device only. Clearing your browser data will delete them.</p>
      </main>
      <Footer />
    </>
  );
}
