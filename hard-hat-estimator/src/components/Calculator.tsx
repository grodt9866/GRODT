"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { priceLines, ruleDefaults, type Rules } from "@/lib/calc";
import { HIP_FACTORS, PITCH_FACTORS, PITCHES } from "@/lib/calc/roofing";
import { useStored } from "@/lib/storage";
import { usePrices } from "@/lib/usePrices";
import { SPECS, toInput, ROOFING_TABLE_SOURCE, type RawInputs } from "@/calculators/specs";
import type { CalculatorId } from "@/lib/jobs";
import {
  Button, Card, Disclaimer, ExampleBanner, Footer, NumberField, Segmented, SectionTitle, SelectField, Toggle, TopBar, money, useToast,
} from "./ui";
import SaveToJob from "./SaveToJob";

function stringify(defaults: Record<string, string | number | boolean>): RawInputs {
  // Numbers become strings so the user can type freely; segmented/select values stay as-is.
  return defaults;
}

export default function Calculator({ id }: { id: CalculatorId }) {
  const spec = SPECS[id];
  const defaultRules = useMemo(() => ruleDefaults(spec.rules), [spec]);
  const [raw, setRaw] = useStored<RawInputs>(`inputs:${id}`, stringify(spec.defaults));
  const [ruleOverrides, setRuleOverrides] = useStored<Record<string, string>>(`rules:${id}`, {});
  const { prices, usingExamples } = usePrices();
  const [saveOpen, setSaveOpen] = useState(false);
  const [toast, showToast] = useToast();

  const rules: Rules = { ...defaultRules };
  for (const [k, v] of Object.entries(ruleOverrides)) {
    const num = parseFloat(v);
    if (v !== "" && Number.isFinite(num)) rules[k] = num;
  }

  const input = toInput(spec, raw);
  const result = spec.compute(input as never, rules);
  const priced = priceLines(result.lines, prices);

  const set = (key: string, v: string | number | boolean) => setRaw((r) => ({ ...r, [key]: v }));
  const val = (key: string) => raw[key] ?? spec.defaults[key];

  return (
    <>
      <TopBar title={spec.title} />
      <main className="flex flex-col gap-4 p-3">
        <Card>
          <SectionTitle>Measurements</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            {spec.fields.map((f) => {
              if (f.showIf && !f.showIf(raw)) return null;
              const full = f.type === "segmented" || f.type === "select" || f.label.length > 22;
              const wrap = (node: React.ReactNode) => <div key={f.key} className={full ? "col-span-2" : ""}>{node}</div>;
              switch (f.type) {
                case "number":
                  return wrap(<NumberField label={f.label} unit={f.unit} stepper={f.stepper} step={f.step} value={String(val(f.key))} onChange={(v) => set(f.key, v)} />);
                case "toggle":
                  return wrap(<Toggle label={f.label} value={Boolean(val(f.key))} onChange={(v) => set(f.key, v)} />);
                case "segmented":
                  return wrap(<Segmented label={f.label} options={f.options} value={val(f.key) as string | number} onChange={(v) => set(f.key, v)} />);
                case "select":
                  return wrap(<SelectField label={f.label} options={f.options} value={val(f.key) as string | number} onChange={(v) => set(f.key, v)} />);
              }
            })}
          </div>
          <button type="button" onClick={() => setRaw(stringify(spec.defaults))} className="mt-3 min-h-12 text-sm font-semibold text-mute underline">
            Reset to example
          </button>
        </Card>

        <Card className="border-hat">
          <SectionTitle>What to buy</SectionTitle>
          <ul className="divide-y divide-line">
            {priced.lines.map((l) => (
              <li key={l.priceKey} className="flex items-center gap-3 py-3">
                <div className="min-w-14 text-center">
                  <div className="display text-4xl leading-none text-hat">{l.qty}</div>
                  <div className="text-xs text-mute">{l.unit}{l.qty === 1 ? "" : "s"}</div>
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{l.name}</div>
                  <div className="text-sm text-mute">{money(l.unitPrice)} / {l.unit}</div>
                </div>
                <div className="text-right text-lg font-bold">{money(l.cost)}</div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t-2 border-hat pt-3">
            <span className="display text-xl">Materials total</span>
            <span className="display text-3xl text-hat">{money(priced.total)}</span>
          </div>
          {usingExamples && <div className="mt-3"><ExampleBanner /></div>}
        </Card>

        <Card>
          <SectionTitle>The numbers</SectionTitle>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2">
            {result.stats.map((s) => (
              <div key={s.label} className="contents">
                <dt className="text-sm text-mute">{s.label}</dt>
                <dd className="text-right font-semibold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Button onClick={() => setSaveOpen(true)} className="w-full">+ Save to job</Button>

        <details className="group rounded-2xl border border-line bg-panel">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between px-4">
            <span className="display text-xl text-hat">Rules of thumb</span>
            <span className="text-2xl text-mute transition group-open:rotate-90">›</span>
          </summary>
          <div className="flex flex-col gap-4 px-4 pb-4">
            <p className="text-sm text-mute">These defaults drive the math. Change any of them to match your materials or crew.</p>
            {spec.rules.map((r) => (
              <div key={r.key}>
                <NumberField label={`${r.label} (${r.unit})`} value={ruleOverrides[r.key] ?? String(r.value)}
                  onChange={(v) => setRuleOverrides((o) => ({ ...o, [r.key]: v }))} />
                <div className="mt-1 flex justify-between text-xs text-mute">
                  <span>Source: {r.source}</span>
                  <span>Default {r.value}</span>
                </div>
              </div>
            ))}
            {id === "roofing" && (
              <div className="text-sm text-mute">
                <p className="mb-2 font-semibold text-white">{ROOFING_TABLE_SOURCE}</p>
                <table className="w-full text-center">
                  <thead><tr><th className="text-left">Pitch</th>{PITCHES.map((p) => <th key={p}>{p}</th>)}</tr></thead>
                  <tbody>
                    <tr><td className="text-left">Rake</td>{PITCHES.map((p) => <td key={p}>{PITCH_FACTORS[p].toFixed(3).slice(1)}</td>)}</tr>
                    <tr><td className="text-left">Hip</td>{PITCHES.map((p) => <td key={p}>{HIP_FACTORS[p].toFixed(3).slice(1)}</td>)}</tr>
                  </tbody>
                </table>
                <p className="mt-1 text-xs">Factors start with 1 (e.g. .118 = 1.118).</p>
              </div>
            )}
            <Button variant="ghost" onClick={() => setRuleOverrides({})}>Reset rules to defaults</Button>
          </div>
        </details>

        <Disclaimer />
        <Link href="/prices" className="text-center text-sm font-semibold text-hat underline">Edit my prices</Link>
      </main>
      <Footer />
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
