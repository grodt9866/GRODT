"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { jobsRepo, useJobs, DEFAULT_BID, JOB_STATUSES, type Job, type BidSettings, type JobStatus } from "@/lib/jobs";
import { usePrices } from "@/lib/usePrices";
import { usePlan } from "@/lib/pro";
import { useBusiness } from "@/lib/business";
import { depositSplit, priceLines, markupToMargin } from "@/lib/calc";
import { defaultScope, jobTotals } from "@/lib/quote";
import { downloadBlob, makeQuotePdf, quoteFileName, shareQuote } from "@/lib/pdf";
import { SPECS } from "@/calculators/specs";
import {
  BottomBar, Button, Card, Section, Disclaimer, ExampleBanner, Footer, IconButton, Label, NumberField, Page, Pill, Segmented, TextField, TopBar, money, useToast,
} from "@/components/ui";
import { CALC_ICONS, Close, Download, Info, Plus, Share, Trash } from "@/components/icons";
import ProGate from "@/components/ProGate";
import { pluralUnit } from "@/lib/units";
import { ToolsCard } from "@/components/brand";
import GetBids from "@/components/GetBids";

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
        <Page bottom="none"><p className="text-mute">This job isn&apos;t on this device. <Link className="text-hat-ink" href="/jobs">Back to My Jobs</Link></p></Page>
      </>
    );
  }
  return <JobDetail job={job} />;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-[13px] font-semibold text-fg">{title}</div>
      <div className="grid grid-cols-2 gap-3">{children}</div>
    </div>
  );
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

  const [draft, setDraft] = useState<Record<string, string>>({});
  const bidField = (k: keyof BidSettings, label: string, unit?: string, prefix?: string) => (
    <NumberField label={label} unit={unit} prefix={prefix} value={draft[k] ?? String(bidSettings[k] || "")}
      onChange={(v) => { setDraft((d) => ({ ...d, [k]: v })); update({ bid: { ...bidSettings, [k]: parseFloat(v) || 0 } }); }} />
  );

  const { materialsSubtotal, bid, materials } = jobTotals({ ...job, bid: bidSettings }, prices);
  const scope = job.scope || defaultScope(job);
  const unpriced = job.items.flatMap((i) => priceLines(i.lines, prices).lines).filter((l) => l.qty > 0 && !(l.unitPrice > 0)).length;
  const { deposit, balance } = depositSplit(bid.bid, bidSettings.depositPct);

  const makePdf = () => makeQuotePdf({ job, business: biz, scope, total: bid.bid, materials, depositPct: bidSettings.depositPct, deposit, balance });
  const onDownload = async () => {
    setBusy(true);
    try { downloadBlob(await makePdf(), quoteFileName(job)); } finally { setBusy(false); }
  };
  const onShare = async () => {
    setBusy(true);
    try {
      const r = await shareQuote(await makePdf(), job, bid.bid);
      if (r === "downloaded") showToast("PDF downloaded");
    } finally { setBusy(false); }
  };

  const row = (label: string, value: string, opts: { strong?: boolean; muted?: boolean } = {}) => (
    <div className={`flex justify-between py-2 text-sm ${opts.strong ? "font-semibold text-fg" : "text-mute"}`}>
      <span>{label}</span><span className="tnum">{value}</span>
    </div>
  );

  return (
    <>
      <TopBar title={job.name} back="/jobs" />
      <Page bottom="bar">
        <Section title="Job details" summary={job.client || "Add client"} defaultOpen={!job.client && job.items.length === 0}>
          <div className="flex flex-col gap-3">
            <TextField label="Job name" value={job.name} onChange={(v) => update({ name: v })} />
            <TextField label="Client" value={job.client} onChange={(v) => update({ client: v })} placeholder="Client name" />
            <TextField label="Address" value={job.address} onChange={(v) => update({ address: v })} placeholder="Job site address" />
            <Segmented label="Status" value={job.status ?? "draft"} options={JOB_STATUSES} onChange={(v: JobStatus) => update({ status: v })} />
          </div>
        </Section>

        <Card flush>
          <div className="px-4 pt-4"><Label right={<span className="tnum text-sm font-semibold">{money(materialsSubtotal)}</span>}>Materials</Label></div>
          {job.items.length === 0 && <p className="px-4 pb-3 text-sm text-mute">Nothing added yet. Pick a calculator below, then tap “Save to job”.</p>}
          <ul className="divide-y divide-line border-t border-line">
            {job.items.map((item) => {
              const p = priceLines(item.lines, prices);
              const Icon = CALC_ICONS[item.calculator];
              return (
                <li key={item.id} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-hat/10 text-hat-ink"><Icon className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{item.title}</div>
                      <ul className="mt-1.5 space-y-0.5 text-[13px]">
                        {p.lines.filter((l) => l.qty > 0).map((l) => (
                          <li key={l.priceKey} className="flex justify-between gap-3 text-mute">
                            <span className="min-w-0"><span className="tnum font-semibold text-fg">{l.qty}</span> {pluralUnit(l.unit, l.qty)} · {l.name}</span>
                            {l.unitPrice > 0
                              ? <span className="tnum shrink-0">{money(l.cost)}</span>
                              : <Link href="/prices" className="shrink-0 font-semibold text-bad underline underline-offset-2">No price</Link>}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <IconButton label="Remove item" onClick={() => confirm("Remove this item?") && update({ items: job.items.filter((i) => i.id !== item.id) })}>
                      <Close className="h-4 w-4" />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
          {unpriced > 0 && (
            <div role="alert" className="mx-4 mb-3 flex gap-2.5 rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
              <span><span className="font-semibold">{unpriced} {unpriced === 1 ? "material has" : "materials have"} no price</span>, so the bid leaves {unpriced === 1 ? "it" : "them"} out.{" "}
                <Link href="/prices" className="font-semibold underline underline-offset-2">Set prices</Link></span>
            </div>
          )}
          <div className="border-t border-line p-4">
            <div className="mb-2 text-xs text-subtle">Add an estimate</div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SPECS) as (keyof typeof SPECS)[]).map((c) => (
                <Link key={c} href={`/${c}`} className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-2 pl-2.5 pr-3.5 text-sm font-medium active:border-hat/60">
                  <Plus className="h-4 w-4 text-hat-ink" />{SPECS[c].title}
                </Link>
              ))}
            </div>
            {usingExamples && job.items.length > 0 && <div className="mt-3"><ExampleBanner /></div>}
          </div>
        </Card>

        {job.items.length > 0 && <ToolsCard id={job.items[0].calculator} />}

        <Section title="Bid builder" summary={money(bid.bid)} defaultOpen>
          <div className="flex flex-col gap-5">
            <Group title="Materials">
              <div className="col-span-2">{bidField("taxPct", "Sales tax", "%")}</div>
            </Group>
            <Group title="Labor">
              {bidField("laborHours", "Hours", "hrs")}
              {bidField("laborRate", "Rate", "/ hr", "$")}
            </Group>
            <Group title="Other costs">
              {bidField("equipment", "Equipment", undefined, "$")}
              {bidField("dumpster", "Dumpster", undefined, "$")}
              {bidField("permits", "Permits", undefined, "$")}
              {bidField("misc", "Misc.", undefined, "$")}
            </Group>
            <Group title="Overhead & profit">
              {bidField("overheadPct", "Overhead", "%")}
              {bidField("markupPct", "Markup", "%")}
            </Group>
            <Group title="Payment terms">
              <div className="col-span-2">{bidField("depositPct", "Deposit due on acceptance", "%")}</div>
            </Group>
          </div>

          <div className="mt-5 divide-y divide-line rounded-xl border border-line bg-ink px-4">
            {row("Materials", money(bid.materials))}
            {row(`Sales tax · ${bidSettings.taxPct || 0}%`, money(bid.tax))}
            {row("Labor", money(bid.labor))}
            {row("Other costs", money(bid.other))}
            {row("Job cost", money(bid.jobCost), { strong: true })}
            {row(`Overhead · ${bidSettings.overheadPct || 0}%`, money(bid.overhead))}
            {row(`Profit · ${bidSettings.markupPct || 0}% markup`, money(bid.profit))}
            <div className="flex items-center justify-between py-3">
              <span className="font-semibold">Bid price</span>
              <span className="display tnum text-[28px] leading-none text-hat-ink">{money(bid.bid)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-mute">Profit margin</span>
              <Pill tone={bid.margin > 0 ? "good" : "neutral"}>{pct(bid.margin)}</Pill>
            </div>
            {bidSettings.depositPct > 0 && <>
              {row(`Deposit due on acceptance · ${bidSettings.depositPct}%`, money(deposit))}
              {row("Balance on completion", money(balance))}
            </>}
          </div>
          <p className="mt-3 flex gap-2.5 text-xs leading-relaxed text-subtle">
            <Info className="mt-px h-4 w-4 shrink-0" />
            <span><span className="font-semibold text-mute">Markup ≠ margin.</span> Markup is added on top of cost; margin is the share of the price that is profit.
              {" "}{bidSettings.markupPct || 0}% markup = {pct(markupToMargin(bidSettings.markupPct))} margin (20% markup ≈ 16.7% margin).</span>
          </p>
        </Section>

        <Section title="Client quote" summary="PDF">
          {!can("pdfQuotes") ? <ProGate feature="PDF quotes" /> : (
            <div className="flex flex-col gap-3">
              <TextField label="Scope of work" multiline value={scope} onChange={(v) => update({ scope: v })} />
              <p className="text-xs leading-relaxed text-subtle">The quote shows your business details, scope, materials and total — never your costs or markup.
                {!biz.name && <> Add your business name and logo under <Link href="/jobs" className="text-hat-ink">My Jobs → Business profile</Link>.</>}</p>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="secondary" size="md" onClick={onDownload} disabled={busy}><Download className="h-5 w-5" />PDF</Button>
                <Button variant="secondary" size="md" onClick={onShare} disabled={busy}><Share className="h-5 w-5" />Share</Button>
              </div>
            </div>
          )}
        </Section>

        <GetBids job={job} scope={scope} materials={materials} business={biz} yourEstimate={bid.jobCost} onToast={showToast} />

        <Disclaimer />
        <Button variant="danger" size="md" onClick={() => { if (confirm(`Delete “${job.name}”? This can't be undone.`)) { jobsRepo.remove(job.id); router.push("/jobs"); } }}>
          <Trash className="h-4 w-4" />Delete job
        </Button>
        <Footer />
      </Page>
      <BottomBar label="Bid price" value={money(bid.bid)}>
        {can("pdfQuotes") && <Button onClick={onShare} disabled={busy}><Share className="h-5 w-5" />Send quote</Button>}
      </BottomBar>
      {toast}
    </>
  );
}

export default function JobPage() {
  return <Suspense fallback={<TopBar title="Job" back="/jobs" />}><JobView /></Suspense>;
}
