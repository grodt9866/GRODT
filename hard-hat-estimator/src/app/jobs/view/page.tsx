"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { jobsRepo, useJobs, DEFAULT_BID, type Job, type BidSettings } from "@/lib/jobs";
import { usePrices } from "@/lib/usePrices";
import { usePlan } from "@/lib/pro";
import { useBusiness } from "@/lib/business";
import { priceLines, markupToMargin } from "@/lib/calc";
import { defaultScope, jobTotals } from "@/lib/quote";
import { downloadBlob, makeQuotePdf, quoteFileName, shareQuote } from "@/lib/pdf";
import { SPECS } from "@/calculators/specs";
import {
  Button, Card, Disclaimer, ExampleBanner, Footer, NumberField, SectionTitle, TextField, TopBar, money, useToast,
} from "@/components/ui";
import ProGate from "@/components/ProGate";

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

function JobView() {
  const id = useSearchParams().get("id") ?? "";
  const { jobs, loaded } = useJobs();
  const job = jobs.find((j) => j.id === id);
  if (!loaded) return <TopBar title="Job" back="/jobs" />;
  if (!job) {
    return (
      <>
        <TopBar title="Job not found" back="/jobs" />
        <main className="p-4 text-mute">This job isn&apos;t on this device. <Link className="text-hat underline" href="/jobs">Back to My Jobs</Link></main>
      </>
    );
  }
  return <JobDetail job={job} />;
}

function JobDetail({ job }: { job: Job }) {
  const router = useRouter();
  const { prices, usingExamples } = usePrices();
  const { can } = usePlan();
  const [biz] = useBusiness();
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();

  const update = (patch: Partial<Job>) => jobsRepo.save({ ...job, ...patch });
  const bidSettings: BidSettings = { ...DEFAULT_BID, ...job.bid };
  const setBid = (k: keyof BidSettings, v: string) => update({ bid: { ...bidSettings, [k]: parseFloat(v) || 0 } });

  // Keep what the user is typing for bid fields (so "8." isn't overwritten).
  const [draft, setDraft] = useState<Record<string, string>>({});
  const bidField = (k: keyof BidSettings, label: string, unit?: string) => (
    <NumberField label={label} unit={unit} value={draft[k] ?? String(bidSettings[k] || "")}
      onChange={(v) => { setDraft((d) => ({ ...d, [k]: v })); setBid(k, v); }} />
  );

  const { materialsSubtotal, bid, materials } = jobTotals({ ...job, bid: bidSettings }, prices);
  const scope = job.scope || defaultScope(job);

  const makePdf = () => makeQuotePdf({ job, business: biz, scope, total: bid.bid, materials });
  const onDownload = async () => {
    setBusy(true);
    try { downloadBlob(await makePdf(), quoteFileName(job)); } finally { setBusy(false); }
  };
  const onShare = async () => {
    setBusy(true);
    try {
      const r = await shareQuote(await makePdf(), job, bid.bid);
      if (r === "downloaded") showToast("Sharing not supported here — PDF downloaded");
    } finally { setBusy(false); }
  };

  const row = (label: string, value: string, strong = false) => (
    <div className={`flex justify-between py-1.5 ${strong ? "border-t border-line pt-2 font-bold" : ""}`}>
      <span className={strong ? "" : "text-mute"}>{label}</span><span>{value}</span>
    </div>
  );

  return (
    <>
      <TopBar title={job.name} back="/jobs" />
      <main className="flex flex-col gap-4 p-3">
        <Card>
          <SectionTitle>Job info</SectionTitle>
          <div className="flex flex-col gap-3">
            <TextField label="Job name" value={job.name} onChange={(v) => update({ name: v })} />
            <TextField label="Client" value={job.client} onChange={(v) => update({ client: v })} />
            <TextField label="Address" value={job.address} onChange={(v) => update({ address: v })} />
          </div>
        </Card>

        <Card>
          <SectionTitle>Materials</SectionTitle>
          {job.items.length === 0 && <p className="mb-3 text-mute">Nothing added yet. Open a calculator and tap “Save to job”.</p>}
          <div className="flex flex-col gap-3">
            {job.items.map((item) => {
              const p = priceLines(item.lines, prices);
              return (
                <div key={item.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold uppercase text-hat">{SPECS[item.calculator]?.title}</div>
                      <div className="font-semibold">{item.title}</div>
                    </div>
                    <button aria-label="Remove item" className="h-10 w-10 shrink-0 text-2xl text-mute"
                      onClick={() => confirm("Remove this item?") && update({ items: job.items.filter((i) => i.id !== item.id) })}>×</button>
                  </div>
                  <ul className="mt-2 text-sm">
                    {p.lines.filter((l) => l.qty > 0).map((l) => (
                      <li key={l.priceKey} className="flex justify-between py-0.5">
                        <span><b className="text-white">{l.qty}</b> <span className="text-mute">{l.unit}{l.qty === 1 ? "" : "s"} · {l.name}</span></span>
                        <span>{money(l.cost)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-1 text-right font-bold">{money(p.total)}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(SPECS) as (keyof typeof SPECS)[]).map((c) => (
              <Link key={c} href={`/${c}`} className="min-h-12 rounded-xl border-2 border-line px-3 py-2.5 text-sm font-bold active:border-hat">+ {SPECS[c].title}</Link>
            ))}
          </div>
          {usingExamples && <div className="mt-3"><ExampleBanner /></div>}
        </Card>

        <Card>
          <SectionTitle>Bid builder</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">{bidField("taxPct", "Sales tax on materials", "%")}</div>
            {bidField("laborHours", "Labor hours", "hrs")}
            {bidField("laborRate", "Labor rate", "$/hr")}
            {bidField("equipment", "Equipment", "$")}
            {bidField("dumpster", "Dumpster", "$")}
            {bidField("permits", "Permits", "$")}
            {bidField("misc", "Misc.", "$")}
            {bidField("overheadPct", "Overhead", "%")}
            {bidField("markupPct", "Profit markup", "%")}
          </div>
          <div className="mt-4 rounded-xl bg-ink p-3">
            {row("Materials", money(bid.materials))}
            {row(`Sales tax (${bidSettings.taxPct || 0}%)`, money(bid.tax))}
            {row("Labor", money(bid.labor))}
            {row("Other costs", money(bid.other))}
            {row("Job cost", money(bid.jobCost), true)}
            {row(`Overhead (${bidSettings.overheadPct || 0}%)`, money(bid.overhead))}
            {row(`Profit (${bidSettings.markupPct || 0}% markup)`, money(bid.profit))}
            <div className="mt-2 flex items-end justify-between border-t-2 border-hat pt-3">
              <span className="display text-2xl">Bid</span>
              <span className="display text-4xl text-hat">{money(bid.bid)}</span>
            </div>
            <div className="mt-1 text-right text-sm text-mute">Profit margin {pct(bid.margin)}</div>
          </div>
          <p className="mt-3 text-sm text-mute">
            <b className="text-white">Markup ≠ margin.</b> Markup is added on top of cost; margin is the share of the final price that is profit.
            A {bidSettings.markupPct || 0}% markup is a {pct(markupToMargin(bidSettings.markupPct))} margin (20% markup ≈ 16.7% margin).
          </p>
          {materialsSubtotal === 0 && job.items.length > 0 && <p className="mt-2 text-sm text-hat">Add prices to see material costs.</p>}
        </Card>

        <Card>
          <SectionTitle>Client quote</SectionTitle>
          {!can("pdfQuotes") ? <ProGate feature="PDF quotes" /> : (
            <div className="flex flex-col gap-3">
              <TextField label="Scope of work (shown on the quote)" multiline value={scope} onChange={(v) => update({ scope: v })} />
              <p className="text-sm text-mute">The quote shows your business info, scope, materials list and total price — not your costs or markup.
                {!biz.name && <> Add your business name and logo in <Link href="/jobs" className="text-hat underline">My Jobs</Link>.</>}</p>
              <Button onClick={onShare} disabled={busy}>Share quote</Button>
              <Button variant="ghost" onClick={onDownload} disabled={busy}>Download PDF</Button>
            </div>
          )}
        </Card>

        <Disclaimer />
        <Button variant="danger" onClick={() => { if (confirm(`Delete “${job.name}”? This can't be undone.`)) { jobsRepo.remove(job.id); router.push("/jobs"); } }}>
          Delete job
        </Button>
      </main>
      <Footer />
      {toast}
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<TopBar title="Job" back="/jobs" />}><JobView /></Suspense>;
}
