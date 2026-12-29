"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { jobsRepo, newId, useJobs, DEFAULT_BID, JOB_STATUSES, type CustomLine, type Job, type BidSettings, type JobStatus } from "@/lib/jobs";
import { usePrices } from "@/lib/usePrices";
import { usePlan } from "@/lib/pro";
import { useBusiness } from "@/lib/business";
import Invoices from "@/components/Invoices";
import { depositSplit, paymentSchedule, priceLines, markupToMargin } from "@/lib/calc";
import { clientSplit, defaultScope, jobTotals, lockedPrices, materialsCsv } from "@/lib/quote";
import { downloadBlob, makeQuotePdf, quoteFileName, quoteNumber, shareQuote } from "@/lib/pdf";
import { SPECS } from "@/calculators/specs";
import { calcDrywall, type DrywallInput } from "@/lib/calc/drywall";
import {
  BottomBar, Button, Card, Section, Disclaimer, ExampleBanner, Footer, IconButton, Label, Modal, NumberField, Page, Pill, Segmented, TextField, Toggle, TopBar, money, useToast,
} from "@/components/ui";
import { Building, CALC_ICONS, ChevronRight, Close, Download, Eye, Info, Plus, Share, Trash } from "@/components/icons";
import ProGate from "@/components/ProGate";
import ChangeOrders from "@/components/ChangeOrders";
import PaymentSteps from "@/components/PaymentSteps";
import { pluralUnit } from "@/lib/units";
import GetBids from "@/components/GetBids";
import ExtraMaterials from "@/components/ExtraMaterials";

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

/** Percent fields can't pass 100 (markup can go to 1000); nothing goes below 0. */
function clampField(k: keyof BidSettings, v: number): number {
  if (!Number.isFinite(v) || v < 0) return 0;
  const max = k === "markupPct" ? 1000 : /Pct$/.test(k) ? 100 : 1e8;
  return Math.min(v, max);
}

const fmtDay = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const TABS = [["materials", "Materials"], ["bid", "Price"], ["quote", "Quote"], ["invoice", "Invoice"], ["bids", "Bids"]] as const;
type Tab = (typeof TABS)[number][0];

function JobDetail({ job }: { job: Job }) {
  const router = useRouter();
  const askedBiz = useRef(false);
  const { prices: livePrices, samplesFor } = usePrices();
  const jobKeys = new Set(job.items.flatMap((i) => i.lines.map((l) => l.priceKey)));
  const liveExamples = samplesFor(jobKeys);
  // Once a quote goes out, its prices are locked so later price edits don't change a sent bid.
  // Materials added after the lock use today's prices.
  const prices = job.priceLock ? { ...livePrices, ...lockedPrices(job) } : livePrices;
  const usingExamples = job.priceLock ? Boolean(job.priceLock.fromSamples) : liveExamples;
  const { can } = usePlan();
  const [biz, setBiz, bizLoaded] = useBusiness();
  // Once the inline business fields show, keep them while the name is typed.
  const [bizInline, setBizInline] = useState(false);
  useEffect(() => { if (bizLoaded && !biz.name) setBizInline(true); }, [bizLoaded, biz.name]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<Tab>("materials");
  // Open the tab named in the link (e.g. #bids from the Bids page).
  useEffect(() => {
    const fromHash = () => { const h = window.location.hash.slice(1); if (TABS.some(([id]) => id === h)) setTab(h as Tab); };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const pickTab = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0 });
  };
  const [toast, showToast] = useToast();

  // Merge onto the latest saved copy so an edit never overwrites changes made elsewhere.
  const update = (patch: Partial<Job>) => jobsRepo.save({ ...(jobsRepo.get(job.id) ?? job), ...patch });
  const bidSettings: BidSettings = { ...DEFAULT_BID, ...job.bid };

  const [draft, setDraft] = useState<Record<string, string>>({});
  const bidField = (k: keyof BidSettings, label: string, unit?: string, prefix?: string, hint?: string) => (
    <NumberField label={label} unit={unit} prefix={prefix} hint={hint} value={draft[k] ?? String(bidSettings[k] || "")}
      onChange={(v) => { setDraft((d) => ({ ...d, [k]: v })); update({ bid: { ...bidSettings, [k]: clampField(k, parseFloat(v)) } }); }}
      onBlur={() => setDraft((d) => { const rest = { ...d }; delete rest[k]; return rest; })} />
  );

  const { materialsSubtotal, bid, materials } = jobTotals({ ...job, bid: bidSettings }, prices);

  // Labor priced per unit: quick picks from what the calculators measured (sq ft, squares, sheets).
  const laborUnit = bidSettings.laborUnit || "sq ft";
  const laborPicks = job.items.flatMap((i) => [
    ...i.stats.map((st) => st.value.match(/^([\d,.]+)\s*(sq ft|squares)$/)).filter(Boolean).map((m) => ({ qty: parseFloat(m![1].replace(/,/g, "")), unit: m![2] === "squares" ? "square" : "sq ft" })),
    ...i.lines.filter((l) => /^(sheet|bundle)$/.test(l.unit) && l.qty > 0).map((l) => ({ qty: l.qty, unit: l.unit })),
  ]).filter((q, idx, all) => q.qty > 0 && all.findIndex((x) => x.qty === q.qty && x.unit === q.unit) === idx).slice(0, 4)
    .map((q) => ({ ...q, label: `${q.qty.toLocaleString()} ${pluralUnit(q.unit, q.qty)}` }));

  const [lineDraft, setLineDraft] = useState<Record<string, string>>({});
  const setLine = (id: string, patch: Partial<CustomLine>) =>
    update({ bid: { ...bidSettings, lines: (bidSettings.lines ?? []).map((l) => (l.id === id ? { ...l, ...patch } : l)) } });
  const addLine = (kind: CustomLine["kind"]) =>
    update({ bid: { ...bidSettings, lines: [...(bidSettings.lines ?? []), { id: newId(), name: "", amount: 0, kind }] } });
  const scope = job.scope || defaultScope(job);
  const unpriced = job.items.flatMap((i) => priceLines(i.lines, prices).lines).filter((l) => l.qty > 0 && !(l.unitPrice > 0)).length;
  const { deposit, balance } = depositSplit(bid.bid, bidSettings.depositPct);
  const dwItems = job.items.filter((i) => i.calculator === "drywall");
  const dwArea = dwItems.reduce((a, i) => a + calcDrywall(i.inputs as unknown as DrywallInput).area, 0);
  const dwSheets = dwItems.reduce((a, i) => a + i.lines.filter((l) => l.priceKey.startsWith("drywall_sheet_")).reduce((b, l) => b + (l.qty || 0), 0), 0);
  const schedule = paymentSchedule(bid.bid, bidSettings.depositPct, job.payments ?? []);

  // Lock today's prices into the job the first time a quote leaves the app.
  const lockPrices = () => {
    if (!(bid.bid > 0)) { alert("This quote comes to $0. Add an estimate or labor on the Price tab before sending it."); return false; }
    // Materials added since the last send still get checked, then join the lock at today's prices.
    // Keys locked at $0 (unpriced when sent) count as new, so a price set since then gets locked in.
    const locked = lockedPrices(job);
    const newKeys = [...jobKeys].filter((k) => !(k in locked));
    if (job.priceLock && newKeys.length === 0 && unpriced === 0) {
      // Same prices, but the bid may have changed (labor, markup…): remember what this quote says.
      if (job.priceLock.total !== bid.bid) update({ priceLock: { ...job.priceLock, total: bid.bid } });
      return true;
    }
    const samples = job.priceLock ? samplesFor(newKeys) : liveExamples;
    if ((samples || unpriced > 0) && !confirm(unpriced > 0
      ? `${unpriced} material${unpriced === 1 ? " has" : "s have"} no price and won't be in the total. Send the quote anyway?`
      : "This quote uses sample prices, not your supplier's. Send it anyway?")) return false;
    const added = Object.fromEntries(newKeys.filter((k) => (livePrices[k] ?? 0) > 0).map((k) => [k, livePrices[k]]));
    update({
      ...((job.status ?? "draft") === "draft" ? { status: "sent" as JobStatus } : {}),
      priceLock: job.priceLock
        ? { ...job.priceLock, fromSamples: Boolean(job.priceLock.fromSamples || samples), prices: { ...job.priceLock.prices, ...added }, total: bid.bid }
        : { at: new Date().toISOString(), fromSamples: samples, prices: added, total: bid.bid },
    });
    return true;
  };
  const makePdf = () => makeQuotePdf({ job, business: biz, scope, total: bid.bid, materials, depositPct: bidSettings.depositPct, deposit, balance, schedule,
    split: bidSettings.showBreakdown ? clientSplit(bid) : undefined });
  const onDownload = async () => {
    if (!lockPrices()) return;
    setBusy(true);
    try { downloadBlob(await makePdf(), quoteFileName(job)); } finally { setBusy(false); }
  };
  const onShare = async () => {
    // Quotes without a business name look anonymous; offer to add it first (once per page visit).
    if (!biz.name && !askedBiz.current) {
      askedBiz.current = true;
      if (confirm("Your quote has no business name, so the client won't know who it's from. Add your name and phone first?")) { router.push("/jobs#business"); return; }
    }
    if (!lockPrices()) return;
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

        <Link href={`/project?id=${job.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 active:bg-surface-2">
          <Building className="h-6 w-6 shrink-0 text-hat-ink" />
          <span className="min-w-0 flex-1"><span className="block font-semibold">Project workspace</span>
            <span className="block truncate text-xs text-mute">Drawings, RFIs, submittals, daily logs, punch list, team</span></span>
          <ChevronRight className="h-5 w-5 shrink-0 text-subtle" />
        </Link>

        <div role="tablist" aria-label="Job sections" className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 -mx-4 grid grid-cols-5 gap-1 border-b border-line bg-ink/95 px-4 py-2 backdrop-blur-md">
          {TABS.map(([id, label], i) => (
            <button key={id} type="button" role="tab" id={`tab-${id}`} aria-controls={`panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
              onClick={() => pickTab(id)}
              onKeyDown={(e) => {
                const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
                if (to === null) return;
                e.preventDefault();
                const next = TABS[(to + TABS.length) % TABS.length][0];
                pickTab(next);
                document.getElementById(`tab-${next}`)?.focus();
              }}
              className={`h-11 rounded-xl px-0.5 text-[13px] font-semibold transition-colors sm:text-sm ${tab === id ? "bg-hat text-black" : "text-mute active:bg-surface-2"}`}>{label}</button>
          ))}
        </div>

        {tab === "materials" && <div role="tabpanel" tabIndex={-1} id="panel-materials" aria-labelledby="tab-materials" className="flex flex-col gap-4">
        <div role="group" aria-label="Who is doing the work?" className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface-2 p-1 text-sm font-semibold">
          {([[true, "I'm doing it myself"], [false, "Bidding for a client"]] as const).map(([v, label]) => (
            <button key={label} type="button" aria-pressed={!!job.diy === v} onClick={() => update({ diy: v })}
              className={`min-h-11 rounded-full px-3 ${!!job.diy === v ? "bg-hat text-black shadow-sm" : "text-mute"}`}>{label}</button>
          ))}
        </div>
        <Card flush id="materials">
          <div className="px-4 pt-4"><Label right={<span className="tnum text-sm font-semibold">{money(materialsSubtotal)}</span>}>Materials</Label></div>
          {job.items.length === 0 && !(job.extras ?? []).length && <p className="px-4 pb-3 text-sm text-mute">Nothing added yet. Pick a calculator below, then tap “Save to job”, or add a material by hand.</p>}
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
                        {p.lines.map((l, li) => (l.qty > 0 || l.calcQty !== undefined) && (
                          <li key={l.priceKey} className="flex items-center justify-between gap-3 text-mute">
                            <span className="min-w-0">
                              <button type="button" className="tnum -my-1 min-h-9 rounded-md px-1 font-semibold text-fg underline decoration-dotted underline-offset-4 active:bg-surface-2"
                                aria-label={`Change quantity of ${l.name} (${l.qty})`}
                                onClick={() => {
                                  const orig = item.lines[li]?.calcQty ?? l.qty;
                                  const v = prompt(`How many ${pluralUnit(l.unit, 2)} of ${l.name.toLowerCase()}? The calculator says ${orig}. Leave blank to go back to that.`, String(l.qty));
                                  if (v === null) return;
                                  const q = v.trim() === "" ? orig : parseFloat(v);
                                  if (!Number.isFinite(q) || q < 0 || q > 1e6) { alert("Enter a number, 0 or more."); return; }
                                  update({ items: job.items.map((it) => it.id !== item.id ? it : { ...it, lines: it.lines.map((x, xi) => xi !== li ? x : (q === orig ? { ...x, qty: orig, calcQty: undefined } : { ...x, qty: q, calcQty: orig })) }) });
                                }}>{l.qty}</button>
                              {" "}{pluralUnit(l.unit, l.qty)} · {l.name}
                              {l.calcQty !== undefined && <span className="ml-1.5 rounded bg-hat/15 px-1.5 py-0.5 text-[11px] font-semibold text-hat-ink">edited</span>}
                            </span>
                            {l.unitPrice > 0
                              ? <span className="tnum shrink-0">{money(l.cost)}</span>
                              : <Link href="/prices" className="shrink-0 font-semibold text-bad underline underline-offset-2">No price</Link>}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <IconButton label={`Remove ${item.title}`} onClick={() => confirm(`Remove “${item.title}” from this job?`) && update({ items: job.items.filter((i) => i.id !== item.id) })}>
                      <Close className="h-4 w-4" />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
          <ExtraMaterials extras={job.extras ?? []} onChange={(extras) => update({ extras })} />
          {unpriced > 0 && (
            <div role="alert" className="mx-4 mb-3 flex gap-2.5 rounded-xl border border-bad/40 bg-bad/10 p-3 text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
              <span><span className="font-semibold">{unpriced} {unpriced === 1 ? "material has" : "materials have"} no price</span>, so the bid leaves {unpriced === 1 ? "it" : "them"} out.{" "}
                <Link href="/prices" className="font-semibold underline underline-offset-2">Set prices</Link></span>
            </div>
          )}
          {job.priceLock && (
            <div className="mx-4 mb-3 flex items-start gap-2.5 rounded-xl border border-line bg-surface-2 p-3 text-sm">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-mute" />
              <span className="flex-1">Prices locked when you sent the quote on {new Date(job.priceLock.at).toLocaleDateString()}, so price changes won&apos;t move this bid.{" "}
                <button type="button" className="font-semibold text-hat-ink underline underline-offset-2"
                  onClick={() => confirm("Use your current prices? The bid total may change.") && update({ priceLock: undefined })}>Use current prices</button></span>
            </div>
          )}
          {(job.items.length > 0 || (job.extras?.length ?? 0) > 0) && (
            <div className="px-4 pb-3">
              <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-hat-ink underline underline-offset-2"
                onClick={() => downloadBlob(new Blob([materialsCsv(job, prices)], { type: "text/csv" }), `${job.name.replace(/[^\w\- ]+/g, "").trim() || "Job"} materials.csv`)}>
                <Download className="h-4 w-4" />Download list for your supplier (CSV)
              </button>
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
            {job.items.length > 0 && (
              job.diy ? (
                <p className="mt-3 text-xs leading-relaxed text-subtle">Doing it yourself: the bar at the bottom shows your materials plus sales tax. <button type="button" className="font-semibold text-hat-ink underline underline-offset-2" onClick={() => update({ diy: false })}>Show the bid price instead</button></p>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-subtle">The bid price ({money(bid.bid)}) is materials plus tax, labor, other costs, overhead and profit; set those on the <button type="button" className="font-semibold text-hat-ink underline underline-offset-2" onClick={() => pickTab("bid")}>Price</button> tab. Doing it yourself? <button type="button" className="font-semibold text-hat-ink underline underline-offset-2" onClick={() => update({ diy: true })}>Show just my materials cost</button></p>
              )
            )}
          </div>
        </Card>

        {job.timeline && job.timeline.phases.length > 0 && (
          <Card>
            <Label>Timeline</Label>
            <p className="-mt-1 mb-2 text-sm text-mute">From the Estimator: {fmtDay(job.timeline.start)} to {fmtDay(job.timeline.finish)}.</p>
            <ol className="divide-y divide-line text-sm">
              {job.timeline.phases.map((p, i) => (
                <li key={i} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="min-w-0">{p.name}{p.wait && <span className="block text-xs text-subtle">Then {p.wait.toLowerCase()}</span>}</span>
                  <span className="shrink-0 text-xs text-mute">{p.start === p.end ? fmtDay(p.start) : `${fmtDay(p.start)} – ${fmtDay(p.end)}`}</span>
                </li>
              ))}
            </ol>
          </Card>
        )}

        {!job.diy && <Button onClick={() => pickTab("bid")}>Next: price the job</Button>}
        </div>}

        {tab === "bid" && <div role="tabpanel" tabIndex={-1} id="panel-bid" aria-labelledby="tab-bid" className="flex flex-col gap-4">
        <Section id="bid" title="Bid builder" summary={money(bid.bid)} defaultOpen>
          <div className="flex flex-col gap-5">
            <Group title="Materials">
              <div className="col-span-2">{bidField("taxPct", "Sales tax", "%", undefined, "Charged on materials only, not labor.")}</div>
            </Group>
            <Group title="Labor">
              <div className="col-span-2">
                <Segmented label="Price labor" value={bidSettings.laborMode ?? "hourly"} onChange={(v: "hourly" | "unit") => update({ bid: { ...bidSettings, laborMode: v } })}
                  options={[{ value: "hourly", label: "By the hour" }, { value: "unit", label: "Per sq ft / unit" }]} />
              </div>
              {(bidSettings.laborMode ?? "hourly") === "hourly" ? <>
                {bidField("laborHours", "Hours", "hrs")}
                {bidField("laborRate", "Rate", "/ hr", "$")}
              </> : <>
                {bidField("laborQty", "Quantity", laborUnit)}
                {bidField("laborUnitRate", "Price", `/ ${laborUnit}`, "$")}
                {laborPicks.length > 0 && (
                  <div className="col-span-2 flex flex-wrap gap-2">
                    {laborPicks.map((q) => (
                      <button key={q.label} className="h-11 rounded-full border border-line bg-surface-2 px-3.5 text-sm font-semibold active:bg-line"
                        onClick={() => { setDraft((d) => ({ ...d, laborQty: String(q.qty) })); update({ bid: { ...bidSettings, laborQty: q.qty, laborUnit: q.unit } }); }}>
                        Use {q.label}
                      </button>
                    ))}
                  </div>
                )}
              </>}
              <div className="col-span-2 flex flex-col gap-2">
                {(bidSettings.lines ?? []).filter((l) => l.kind === "labor").map((l) => (
                  <div key={l.id} className="grid grid-cols-[1fr_4.5rem_5.5rem_auto] items-end gap-2">
                    <TextField label="Crew or trade" value={l.name} placeholder="e.g. Tapers" onChange={(v) => setLine(l.id, { name: v })} />
                    <NumberField label="Hours" compact value={lineDraft[`${l.id}:h`] ?? (l.hours ? String(l.hours) : "")}
                      onChange={(v) => { setLineDraft((d) => ({ ...d, [`${l.id}:h`]: v })); const h = parseFloat(v) || 0; setLine(l.id, { hours: h, amount: Math.round(h * (l.rate ?? 0) * 100) / 100 }); }} />
                    <NumberField label="Rate / hr" prefix="$" compact value={lineDraft[`${l.id}:r`] ?? (l.rate ? String(l.rate) : "")}
                      onChange={(v) => { setLineDraft((d) => ({ ...d, [`${l.id}:r`]: v })); const r = parseFloat(v) || 0; setLine(l.id, { rate: r, amount: Math.round((l.hours ?? 0) * r * 100) / 100 }); }} />
                    <IconButton label={`Remove ${l.name || "labor line"}`} onClick={() => update({ bid: { ...bidSettings, lines: (bidSettings.lines ?? []).filter((x) => x.id !== l.id) } })}>
                      <Close className="h-4 w-4" />
                    </IconButton>
                  </div>
                ))}
                <button type="button" onClick={() => addLine("labor")}
                  className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold active:bg-ink">
                  <Plus className="h-4 w-4" />Add another crew or trade
                </button>
              </div>
            </Group>
            <Group title="Other costs">
              {bidField("equipment", "Equipment", undefined, "$")}
              {bidField("dumpster", "Dumpster", undefined, "$")}
              {bidField("permits", "Permits", undefined, "$")}
              {bidField("misc", "Misc.", undefined, "$")}
            </Group>
            <div>
              <div className="mb-2 text-[13px] font-semibold text-fg">Subcontractors &amp; allowances</div>
              {(bidSettings.lines ?? []).some((l) => l.kind !== "labor") && (
                <ul className="mb-3 flex flex-col gap-2">
                  {(bidSettings.lines ?? []).filter((l) => l.kind !== "labor").map((l) => (
                    <li key={l.id} className="flex flex-col gap-1">
                      <div className="grid grid-cols-[1fr_8.5rem_auto] items-end gap-2">
                      <TextField label={l.kind === "sub" ? "Subcontractor" : l.kind === "allowance" ? "Allowance" : "Item"} value={l.name}
                        onChange={(v) => setLine(l.id, { name: v })} placeholder={l.kind === "sub" ? "e.g. Electrician" : "e.g. Light fixtures"} />
                      <NumberField label="Amount" prefix="$" compact value={lineDraft[l.id] ?? (l.amount ? String(l.amount) : "")}
                        onChange={(v) => { setLineDraft((d) => ({ ...d, [l.id]: v })); setLine(l.id, { amount: parseFloat(v) || 0 }); }} />
                      <IconButton label={`Remove ${l.name || "line"}`} onClick={() => update({ bid: { ...bidSettings, lines: (bidSettings.lines ?? []).filter((x) => x.id !== l.id) } })}>
                        <Close className="h-4 w-4" />
                      </IconButton>
                      </div>
                      <label className="flex min-h-11 items-center gap-2.5 text-sm text-mute">
                        <input type="checkbox" className="h-5 w-5 accent-hat" checked={Boolean(l.atCost)} onChange={(e) => setLine(l.id, { atCost: e.target.checked })} />
                        Pass through at cost (no overhead or markup)
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Button size="md" variant="secondary" onClick={() => addLine("sub")}><Plus className="h-5 w-5" />Subcontractor</Button>
                <Button size="md" variant="secondary" onClick={() => addLine("allowance")}><Plus className="h-5 w-5" />Allowance</Button>
              </div>
            </div>
            <Group title="Overhead & profit">
              {bidField("overheadPct", "Overhead", "%", undefined, "% of job cost: truck, insurance, phone, office.")}
              {bidField("markupPct", "Markup", "%", undefined, "Your profit, added on top of cost + overhead.")}
              <div className="col-span-2">
                <Segmented label="Round the bid up to" value={bidSettings.roundTo ?? 0} onChange={(v: number) => update({ bid: { ...bidSettings, roundTo: v } })}
                  options={[{ value: 0, label: "Cents" }, { value: 1, label: "$1" }, { value: 10, label: "$10" }, { value: 100, label: "$100" }]} />
              </div>
            </Group>
            <Group title="Payment terms">
              <div className="col-span-2">{bidField("depositPct", "Deposit due on acceptance", "%")}</div>
              {!can("paymentSchedule") ? <ProGate feature="Payment schedules" /> : <PaymentSteps steps={job.payments ?? []} depositPct={bidSettings.depositPct} onChange={(payments) => update({ payments })} />}
            </Group>
          </div>

          <div className="mt-5 divide-y divide-line rounded-xl border border-line bg-ink px-4">
            {row("Materials", money(bid.materials))}
            {row(`Sales tax · ${bidSettings.taxPct || 0}%`, money(bid.tax))}
            {row("Labor", money(bid.labor))}
            {row("Other costs", money(bid.other))}
            {bid.subs > 0 && row("Subcontractors & allowances", money(bid.subs))}
            {row("Job cost", money(bid.jobCost), { strong: true })}
            {row(`Overhead · ${bidSettings.overheadPct || 0}%`, money(bid.overhead))}
            {row(`Profit · ${bidSettings.markupPct || 0}% markup${bidSettings.roundTo ? " + rounding" : ""}`, money(bid.profit))}
            <div className="flex items-center justify-between py-3">
              <span className="font-semibold">Bid price</span>
              <span className="display tnum text-[28px] leading-none text-hat-ink">{money(bid.bid)}</span>
            </div>
            <div className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-mute">Net profit margin <span className="text-subtle">(after overhead)</span></span>
              <Pill tone={bid.margin > 0 ? "good" : "neutral"}>{pct(bid.margin)}</Pill>
            </div>
            {dwArea > 0 && job.items.every((i) => i.calculator === "drywall") && (
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-mute">Hung &amp; finished <span className="text-subtle">({Math.round(dwArea).toLocaleString()} sq ft · {dwSheets} sheets)</span></span>
                <span className="tnum font-semibold">{money(bid.bid / dwArea)}/sq ft · {money(dwSheets ? bid.bid / dwSheets : 0)}/sheet</span>
              </div>
            )}
            {schedule.map((r) => <Fragment key={r.name + r.pct}>{row(`${r.name} · ${+r.pct.toFixed(2)}%`, money(r.amount))}</Fragment>)}
          </div>
          <p className="mt-3 flex gap-2.5 text-xs leading-relaxed text-subtle">
            <Info className="mt-px h-4 w-4 shrink-0" />
            <span><span className="font-semibold text-mute">Markup isn&apos;t margin.</span> Markup is added on top of cost; margin is the share of the price you keep.
              {" "}A {bidSettings.markupPct || 0}% markup leaves you a {pct(markupToMargin(bidSettings.markupPct))} margin.</span>
          </p>
        </Section>

        <Button onClick={() => pickTab("quote")}>Next: preview and send the quote</Button>
        </div>}

        {tab === "quote" && <div role="tabpanel" tabIndex={-1} id="panel-quote" aria-labelledby="tab-quote" className="flex flex-col gap-4">
        {job.priceLock && (
          <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-2 p-3 text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-mute" />
            <span>Quote sent {new Date(job.priceLock.at).toLocaleDateString()}. Prices are locked for this job, so later price changes won&apos;t move it.</span>
          </div>
        )}
        <Section id="quote" title="Client quote" summary="PDF" defaultOpen>
          {(
            <div className="flex flex-col gap-3">
              <TextField label="Scope of work" multiline value={scope} onChange={(v) => update({ scope: v })} />
              <Toggle label="Show the client a materials / labor split" value={Boolean(bidSettings.showBreakdown)} onChange={(v) => update({ bid: { ...bidSettings, showBreakdown: v } })} />
              {bidSettings.showBreakdown && <p className="-mt-1 text-xs leading-relaxed text-subtle">Overhead and profit are spread across both parts, so the client&apos;s materials figure is higher than your supplier cost.</p>}
              {bizLoaded && (bizInline || !biz.name) && (
                <div className="flex flex-col gap-3 rounded-xl border border-hat/50 bg-hat/10 p-3">
                  <p className="flex items-start gap-2.5 text-sm">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-hat-ink" />
                    <span>Put your name on the quote so the client knows who it&apos;s from. It&apos;s saved for every job. <Link href="/jobs#business" className="font-semibold text-hat-ink underline underline-offset-2">Add a logo and license</Link></span>
                  </p>
                  <TextField label="Business name" value={biz.name} onChange={(v) => setBiz({ ...biz, name: v.slice(0, 120) })} />
                  <TextField label="Phone" type="tel" value={biz.phone} onChange={(v) => setBiz({ ...biz, phone: v.slice(0, 40) })} />
                </div>
              )}
              <p className="text-xs leading-relaxed text-subtle">The quote shows your business details, scope, materials and total, never your costs or markup.</p>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="secondary" size="md" onClick={() => setPreview(true)}><Eye className="h-5 w-5" />Preview</Button>
                <Button variant="secondary" size="md" onClick={onDownload} disabled={busy}><Download className="h-5 w-5" />PDF</Button>
                <Button variant="secondary" size="md" onClick={onShare} disabled={busy}><Share className="h-5 w-5" />Share</Button>
              </div>
            </div>
          )}
        </Section>

        {(job.priceLock || (job.changeOrders?.length ?? 0) > 0) && (
          (!can("changeOrders") ? <ProGate feature="Change orders" /> : <ChangeOrders job={job} business={biz} original={job.priceLock?.total ?? bid.bid} current={bid.bid} onChange={(changeOrders) => update({ changeOrders })} onToast={showToast} />)
        )}
        {job.priceLock && <Button onClick={() => pickTab("invoice")}>Next: invoice the client</Button>}

        </div>}

        {tab === "invoice" && <div role="tabpanel" tabIndex={-1} id="panel-invoice" aria-labelledby="tab-invoice" className="flex flex-col gap-4">
        <Invoices job={job} business={biz} contract={job.priceLock?.total ?? bid.bid} update={update} onToast={showToast} />
        </div>}

        {tab === "bids" && <div role="tabpanel" tabIndex={-1} id="panel-bids" aria-labelledby="tab-bids" className="flex flex-col gap-4">
        <GetBids job={job} scope={scope} materials={materials} business={biz} yourEstimate={bid.jobCost} onToast={showToast} />

        </div>}

        <Disclaimer />
        <Button variant="secondary" size="md" onClick={() => { const copy = jobsRepo.duplicate(job); router.push(`/jobs/view/?id=${copy.id}`); }}>
          <Plus className="h-4 w-4" />Copy as a new job
        </Button>
        <Button variant="danger" size="md" onClick={() => { if (confirm(`Delete “${job.name}”? This can't be undone.`)) { jobsRepo.remove(job.id); router.push("/jobs"); } }}>
          <Trash className="h-4 w-4" />Delete job
        </Button>
        <Footer />
      </Page>
      <Modal open={preview} onClose={() => setPreview(false)} title="What your client sees">
        <div className="rounded-xl border border-line bg-ink p-4 text-sm">
          <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
            <div className="min-w-0">
              <div className="font-semibold">{biz.name || "Your business name"}</div>
              <div className="text-xs text-subtle">{[biz.phone, biz.email, biz.license && `Lic. ${biz.license}`].filter(Boolean).join(" · ") || "Add your details under My Jobs → Business profile"}</div>
            </div>
            <div className="shrink-0 text-right text-xs text-subtle">QUOTE<br />{quoteNumber(job)}</div>
          </div>
          <div className="py-3 text-xs text-mute">For <span className="font-semibold text-fg">{job.client || "Client name"}</span>{job.address && <> · {job.address}</>}</div>
          <div className="whitespace-pre-line text-[13px]">{scope || "Add a scope of work."}</div>
          {materials.length > 0 && (
            <ul className="mt-3 space-y-0.5 border-t border-line pt-3 text-[13px] text-mute">
              {materials.map((m) => <li key={m.name}><span className="tnum font-semibold text-fg">{m.qty}</span> {pluralUnit(m.unit, m.qty)} · {m.name}</li>)}
            </ul>
          )}
          <div className="mt-3 space-y-1 border-t border-line pt-3">
            {bidSettings.showBreakdown && (() => { const sp = clientSplit(bid); return <>
              <div className="flex justify-between text-mute"><span>Materials</span><span className="tnum">{money(sp.materials)}</span></div>
              <div className="flex justify-between text-mute"><span>Labor &amp; everything else</span><span className="tnum">{money(sp.rest)}</span></div>
            </>; })()}
            <div className="flex items-center justify-between"><span className="font-semibold">Total</span><span className="display tnum text-2xl">{money(bid.bid)}</span></div>
            {schedule.map((r) => (
              <div key={r.name + r.pct} className="flex justify-between gap-3 text-mute"><span>{r.name} ({+r.pct.toFixed(2)}%)</span><span className="tnum">{money(r.amount)}</span></div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-xs text-subtle">Your costs, overhead and markup are never on the quote.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="secondary" size="md" onClick={() => { setPreview(false); onDownload(); }} disabled={busy}><Download className="h-5 w-5" />PDF</Button>
          <Button size="md" onClick={() => { setPreview(false); onShare(); }} disabled={busy}><Share className="h-5 w-5" />Send</Button>
        </div>
      </Modal>
      {job.diy ? (
        <BottomBar label="Your materials + tax" value={money(bid.materialsWithTax)} sub={`${usingExamples ? "Sample prices · " : ""}Materials ${money(materialsSubtotal)} + ${money(bid.tax)} tax`}>
          <Button variant="secondary" onClick={() => update({ diy: false })}>Bid price</Button>
        </BottomBar>
      ) : (
        <BottomBar label="Bid price" value={money(bid.bid)} sub={`${usingExamples ? "Sample prices · " : ""}Materials ${money(materialsSubtotal)} + labor`}>
          {<Button onClick={onShare} disabled={busy}><Share className="h-5 w-5" />Send quote</Button>}
        </BottomBar>
      )}
      {toast}
    </>
  );
}

export default function JobPage() {
  return <Suspense fallback={<TopBar title="Job" back="/jobs" />}><JobView /></Suspense>;
}
