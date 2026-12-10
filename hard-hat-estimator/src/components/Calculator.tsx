"use client";
import { pluralUnit } from "@/lib/units";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { priceLines, ruleDefaults, type Rules } from "@/lib/calc";
import { HIP_FACTORS, PITCH_FACTORS, PITCHES } from "@/lib/calc/roofing";
import { useStored } from "@/lib/storage";
import { usePrices } from "@/lib/usePrices";
import { FAQ } from "@/calculators/faq";
import { SPECS, toInput, ROOFING_TABLE_SOURCE, type Field, type RawInputs } from "@/calculators/specs";
import { jobsRepo, type CalculatorId } from "@/lib/jobs";
import { leadNotesFor } from "@/lib/leadBid";
import {
  BottomBar, Button, Card, Disclaimer, ExampleBanner, Footer, IconButton, Label, NumberField, Page, Pill, Segmented,
  SelectField, Toggle, TopBar, money, useToast,
} from "./ui";
import { CALC_ICONS, ChevronDown, Plus, Reset } from "./icons";
import SaveToJob from "./SaveToJob";
import { ToolsCard, VideosCard } from "./brand";
import { parsePrefill, prefillQuery } from "@/lib/prefill";
import { makeShareCard } from "@/lib/shareCard";
import { BASE_PATH, BRAND } from "@/lib/brand";
import { downloadBlob } from "@/lib/pdf";
import { Share, Users, ChevronRight } from "./icons";
import { CALC_TRADE } from "@/lib/directory";

const plural = pluralUnit;

export default function Calculator({ id }: { id: CalculatorId }) {
  const spec = SPECS[id];
  const Icon = CALC_ICONS[id];
  const defaultRules = useMemo(() => ruleDefaults(spec.rules), [spec]);
  const [raw, setRaw, inputsLoaded] = useStored<RawInputs>(`inputs:${id}`, spec.defaults);

  // Links like /drywall/?l=12&w=12&h=8 (from a video's "link in bio") open pre-filled.
  // "Bid it" on an Open jobs lead adds ?job=<id>: start fresh, and save straight to that job.
  const [bidJob, setBidJob] = useState<{ id: string; name: string; notes: string[] } | null>(null);
  useEffect(() => {
    if (!inputsLoaded) return;
    const params = new URLSearchParams(window.location.search);
    const pre = parsePrefill(spec.fields, params);
    const job = params.get("job") ? jobsRepo.get(params.get("job")!) : undefined;
    if (Object.keys(pre).length || job) setRaw({ ...spec.defaults, ...pre });
    if (job) setBidJob({ id: job.id, name: job.name, notes: leadNotesFor(job.id, id) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputsLoaded]);
  const [ruleOverrides, setRuleOverrides] = useStored<Record<string, string>>(`rules:${id}`, {});
  const { prices, samplesFor } = usePrices();
  const [saveOpen, setSaveOpen] = useState(false);
  const [toast, showToast] = useToast();

  const rules: Rules = { ...defaultRules };
  const changed = new Set<string>();
  for (const [k, v] of Object.entries(ruleOverrides)) {
    const num = parseFloat(v);
    // Zero or negative sizes and coverages make no sense (a 0 lb bucket buys nothing); keep the default.
    if (v !== "" && Number.isFinite(num) && num > 0) {
      rules[k] = num;
      if (num !== defaultRules[k]) changed.add(k);
    }
  }

  const input = toInput(spec, raw);
  const result = spec.compute(input as never, rules);
  const priced = priceLines(result.lines, prices);
  const usingExamples = samplesFor(result.lines.map((l) => l.priceKey));
  const set = (key: string, v: string | number | boolean) => setRaw((r) => ({ ...r, [key]: v }));
  const val = (key: string) => raw[key] ?? spec.defaults[key];
  const [sharing, setSharing] = useState(false);

  const shareImage = async () => {
    setSharing(true);
    try {
      const blob = await makeShareCard({ title: spec.title, subtitle: spec.describe(input).replace(new RegExp(`^${spec.title}:?\\s*`, "i"), ""), lines: result.lines });
      const file = new File([blob], `${spec.title} estimate - Hard Hat Estimator.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        // Many apps drop `url` when a file is shared, so the link goes in the text too.
        const link = `${BRAND.siteUrl || window.location.origin + BASE_PATH}/${id}/`;
        await navigator.share({ files: [file], text: `Free ${spec.title.toLowerCase()} calculator: ${link}\n${BRAND.followLine}` }).catch(() => undefined);
      } else {
        downloadBlob(blob, file.name);
        showToast("Image saved");
      }
    } finally { setSharing(false); }
  };

  const shareLink = async () => {
    const base = BRAND.siteUrl || window.location.origin + BASE_PATH;
    const url = `${base}/${id}/${prefillQuery(raw, spec.defaults)}`;
    const text = `${spec.title} estimate: ${result.lines.filter((l) => l.qty > 0).map((l) => `${l.qty} ${pluralUnit(l.unit, l.qty)} ${l.name.toLowerCase()}`).join(", ")}`;
    if (navigator.share) await navigator.share({ title: `${spec.title} estimate`, text, url }).catch(() => undefined);
    else { await navigator.clipboard?.writeText(url); showToast("Link copied"); }
  };

  // A plain checklist to text to yourself or paste into notes at the store.
  const copyList = async () => {
    const rows = priced.lines.filter((l) => l.qty > 0).map((l) => `☐ ${l.qty} ${plural(l.unit, l.qty)} · ${l.name}${l.unitPrice > 0 ? ` (${money(l.cost)})` : ""}`);
    const text = [`${spec.describe(input)}`, ...rows, `Total about ${money(priced.total)}${usingExamples ? " at sample prices" : ""}`].join("\n");
    try { await navigator.clipboard.writeText(text); showToast("Shopping list copied"); }
    catch { if (navigator.share) await navigator.share({ title: "Shopping list", text }).catch(() => undefined); }
  };

  const advanced = new Set(spec.advanced ?? []);
  const advancedFields = spec.fields.filter((f) => advanced.has(f.key));
  // Open "More options" when one of them is set to something other than its default.
  const advancedInUse = advancedFields.some((f) => {
    const v = raw[f.key], d = spec.defaults[f.key];
    return v !== undefined && String(v) !== String(d) && !(String(v) === "" && !d) && !(f.type === "number" && (parseFloat(String(v)) || 0) === (parseFloat(String(d)) || 0));
  });
  const renderField = (f: Field) => {
              if (f.showIf && !f.showIf(raw)) return null;
              const full = f.type === "segmented" || f.type === "select" || (f.type === "number" && f.full) || f.label.length > 22;
              const wrap = (node: React.ReactNode) => <div key={f.key} className={full ? "col-span-2" : ""}>{node}</div>;
              switch (f.type) {
                case "number":
                  return wrap(<NumberField label={f.label} unit={f.unit} hint={f.hint} stepper={f.stepper} step={f.step} value={String(val(f.key))} onChange={(v) => set(f.key, v)} />);
                case "toggle":
                  return wrap(<Toggle label={f.label} value={Boolean(val(f.key))} onChange={(v) => set(f.key, v)} />);
                case "segmented":
                  return wrap(<Segmented label={f.label} options={f.options} value={val(f.key) as string | number} onChange={(v) => set(f.key, v)} />);
                case "select":
                  return wrap(<SelectField label={f.label} options={f.options} value={val(f.key) as string | number} onChange={(v) => set(f.key, v)} />);
              }
            };

  return (
    <>
      <TopBar title={`${spec.title} calculator`} action={
        <IconButton label="Reset measurements to the example" onClick={() => confirm("Reset your measurements to the example?") && setRaw(spec.defaults)}><Reset className="h-5 w-5" /></IconButton>
      } />
      <Page bottom="bar">
        <div className="flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hat/10 text-hat-ink"><Icon className="h-6 w-6" /></div>
          <p className="text-sm text-mute">{spec.blurb}. Results update as you type.</p>
        </div>

        {bidJob && (
          <section className="rounded-2xl border border-hat/40 bg-hat/10 p-4 text-sm">
            <div className="font-semibold">Bidding: {bidJob.name}</div>
            {bidJob.notes.map((n) => <p key={n} className="mt-1.5 leading-relaxed text-mute">{n}</p>)}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <Link href={`/jobs/view/?id=${bidJob.id}`} className="font-semibold text-hat-ink underline underline-offset-2">Back to the job</Link>
              <button type="button" className="font-semibold text-mute underline underline-offset-2" onClick={() => setSaveOpen(true)}>Save to a different job</button>
            </div>
          </section>
        )}

        <Card>
          <Label>Measurements</Label>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            {spec.fields.filter((f) => !advanced.has(f.key)).map(renderField)}
          </div>
          {advanced.size > 0 && (
            <details className="group mt-4 border-t border-line pt-3" open={advancedInUse || undefined}>
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm font-semibold">
                <span>More options <span className="font-normal text-subtle">({advancedFields.length})</span>{advancedInUse && <span className="ml-2 rounded bg-hat/15 px-1.5 py-0.5 text-[11px] text-hat-ink">in use</span>}</span>
                <ChevronDown className="h-4 w-4 text-subtle transition group-open:rotate-180" />
              </summary>
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
                {advancedFields.map(renderField)}
              </div>
            </details>
          )}
        </Card>

        <Card flush>
          <div className="px-4 pt-4"><Label right={<span className="text-xs text-subtle">Rounded up to whole units</span>}>What to buy</Label></div>
          <ul className="divide-y divide-line border-y border-line">
            {priced.lines.map((l) => (
              <li key={l.priceKey} className="grid grid-cols-[3.75rem_1fr_auto] items-center gap-3 px-4 py-3">
                <div className="text-center">
                  <div className="tnum text-2xl font-bold leading-none text-fg">{l.qty}</div>
                  <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-subtle">{plural(l.unit, l.qty)}</div>
                </div>
                <div className="min-w-0">
                  <div className="truncate font-medium">{l.name}</div>
                  <div className="tnum text-xs text-subtle">{money(l.unitPrice)} / {l.unit}</div>
                  {l.note && <div className="mt-1 text-xs font-medium text-hat-ink">{l.note}</div>}
                </div>
                <div className="tnum text-right font-semibold">{money(l.cost)}</div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-semibold text-mute">Materials total</span>
            <span className="tnum text-lg font-bold">{money(priced.total)}</span>
          </div>
          {usingExamples && <div className="px-4 pb-4"><ExampleBanner /></div>}
        </Card>

        <Card>
          <Label>Breakdown</Label>
          <dl className="divide-y divide-line">
            {result.stats.map((s) => (
              <div key={s.label} className="flex items-center justify-between py-2.5 text-sm">
                <dt className="text-mute">{s.label}</dt>
                <dd className="tnum font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" size="md" onClick={shareImage} disabled={sharing}><Share className="h-5 w-5" />Share image</Button>
          <Button variant="secondary" size="md" onClick={shareLink}>Send link</Button>
          <Button variant="secondary" size="md" className="col-span-2" onClick={copyList}>Copy shopping list</Button>
        </div>

        <Link href={`/pros/?trade=${encodeURIComponent(CALC_TRADE[id])}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-surface-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-hat/15 text-hat-ink"><Users className="h-5 w-5" /></div>
          <div className="flex-1">
            <div className="font-semibold">Rather hire it out?</div>
            <div className="text-xs text-mute">Find a local {CALC_TRADE[id].toLowerCase()} pro — or a sub for your crew</div>
          </div>
          <ChevronRight className="h-5 w-5 text-subtle" />
        </Link>

        <ToolsCard id={id} materials={result.lines.filter((l) => l.qty > 0).map((l) => l.name)} />
        <VideosCard id={id} />

        <details className="group rounded-2xl border border-line bg-surface">
          <summary className="flex min-h-16 cursor-pointer items-center gap-3 px-4">
            <div className="flex-1">
              <div className="font-semibold">Rules of thumb</div>
              <div className="text-xs text-subtle">Defaults behind the math, with sources</div>
            </div>
            {changed.size > 0 && <Pill tone="hat">{changed.size} changed</Pill>}
            <ChevronDown className="h-5 w-5 text-subtle transition group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-line border-t border-line">
            {spec.rules.map((r) => (
              <li key={r.key} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    {changed.has(r.key) && <span className="h-1.5 w-1.5 rounded-full bg-hat" aria-label="changed" />}
                    {r.label}
                  </div>
                  <div className="text-xs text-subtle">{r.source} · default {r.value} {r.unit}</div>
                </div>
                <div className="w-32 shrink-0">
                  <NumberField compact hideLabel label={`${r.label} (${r.unit})`} unit={r.unit} value={ruleOverrides[r.key] ?? String(r.value)}
                    onChange={(v) => setRuleOverrides((o) => ({ ...o, [r.key]: v }))} />
                </div>
              </li>
            ))}
          </ul>
          {id === "roofing" && (
            <div className="border-t border-line px-4 py-3 text-xs text-subtle">
              <p className="mb-2 font-medium text-mute">{ROOFING_TABLE_SOURCE}</p>
              <div className="overflow-x-auto">
                <table className="tnum w-full text-center">
                  <thead><tr className="text-mute"><th className="py-1 pr-2 text-left font-medium">Pitch</th>{PITCHES.map((p) => <th key={p} className="font-medium">{p}/12</th>)}</tr></thead>
                  <tbody>
                    <tr><td className="py-1 pr-2 text-left">Area</td>{PITCHES.map((p) => <td key={p}>{PITCH_FACTORS[p].toFixed(3)}</td>)}</tr>
                    <tr><td className="py-1 pr-2 text-left">Hip</td>{PITCHES.map((p) => <td key={p}>{HIP_FACTORS[p].toFixed(3)}</td>)}</tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {changed.size > 0 && (
            <div className="border-t border-line p-2">
              <Button variant="ghost" size="md" className="w-full" onClick={() => setRuleOverrides({})}>Reset rules to defaults</Button>
            </div>
          )}
        </details>

        <section aria-labelledby="how-it-works" className="rounded-2xl border border-line bg-surface p-4">
          <h2 id="how-it-works" className="text-base font-bold">How this {spec.title.toLowerCase()} calculator works</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mute">{FAQ[id].intro}</p>
          <div className="mt-3 divide-y divide-line border-t border-line">
            {FAQ[id].items.map((f) => (
              <details key={f.q} className="group py-1">
                <summary className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
                  <h3 className="flex-1">{f.q}</h3>
                  <ChevronDown className="h-4 w-4 shrink-0 text-subtle transition group-open:rotate-180" />
                </summary>
                <p className="pb-2 text-sm leading-relaxed text-mute">{f.a}</p>
              </details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org", "@type": "FAQPage",
            mainEntity: FAQ[id].items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }).replace(/</g, "\\u003c") }} />
        </section>

        <Disclaimer />
        <Link href="/prices" className="text-center text-sm font-medium text-mute underline-offset-4 active:underline">Edit my prices</Link>
        <Footer />
      </Page>

      <BottomBar label={usingExamples ? "Materials · sample prices" : "Materials total"} value={money(priced.total)}>
        {bidJob ? (
          <Button onClick={() => {
            if (jobsRepo.addItem(bidJob.id, { calculator: id, title: spec.describe(input), inputs: input, lines: result.lines, stats: result.stats })) showToast(`Saved to ${bidJob.name}`);
            else { setBidJob(null); setSaveOpen(true); }
          }}><Plus className="h-5 w-5" />Save to this job</Button>
        ) : <Button onClick={() => setSaveOpen(true)}><Plus className="h-5 w-5" />Save to job</Button>}
      </BottomBar>

      <SaveToJob
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        onSaved={(name) => showToast(`Saved to ${name}`)}
        item={{ calculator: id, title: spec.describe(input), inputs: input, lines: result.lines, stats: result.stats }}
      />
      {toast}
    </>
  );
}
