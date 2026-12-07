"use client";
import { useRef, useState } from "react";
import { csvToPrices, pricesToCsv } from "@/lib/priceCsv";
import { downloadBlob } from "@/lib/pdf";
import { PRICE_ITEMS } from "@/lib/prices";
import { usePrices } from "@/lib/usePrices";
import { Button, Footer, NumberField, Page, Pill, TabBar, TopBar } from "@/components/ui";
import { Download, Info } from "@/components/icons";

const groups = [...new Set(PRICE_ITEMS.map((p) => p.group))];

export default function PricesPage() {
  const { custom, setCustom, usingExamples, samples, sampleFactor, setSampleFactor } = usePrices();
  const shift = Math.round((sampleFactor - 1) * 1000) / 10;
  const [adj, setAdj] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const setCount = PRICE_ITEMS.filter((p) => custom[p.key] !== undefined).length;

  return (
    <>
      <TopBar title="Prices" back={null} action={<span className="pr-3 text-xs text-subtle tnum">{setCount} of {PRICE_ITEMS.length} set</span>} />
      <Page>
        {usingExamples && (
          <div className="flex gap-3 rounded-2xl border border-hat/30 bg-hat/10 p-4">
            <Info className="h-5 w-5 shrink-0 text-hat-ink" />
            <div>
              <p className="font-semibold">Add your supplier&apos;s prices for a bid-ready total.</p>
              <p className="mt-1 text-sm text-mute">Until you do, the grey sample prices are used. You can also move all the sample prices up or down at once below. Your prices stay on this device.</p>
            </div>
          </div>
        )}
        <section className="rounded-2xl border border-line bg-surface p-4">
          <NumberField compact label="Adjust all sample prices by a percentage" unit="%" value={adj} onChange={setAdj} placeholder="10" />
          <div className="mt-3 grid grid-cols-2 gap-3">
            {([["Raise", 1], ["Lower", -1]] as const).map(([label, sign]) => (
              <Button key={label} size="md" variant="secondary" disabled={!(parseFloat(adj) > 0 && parseFloat(adj) < 100)} onClick={() => {
                // Scales the samples only: they stay marked as samples, so quotes still warn until real prices are in.
                const f = 1 + (sign * parseFloat(adj)) / 100;
                setSampleFactor((s) => Math.min(10, Math.max(0.1, Math.round((s || 1) * f * 10000) / 10000)));
                setAdj("");
              }}>{label} {parseFloat(adj) > 0 ? `${parseFloat(adj)}%` : ""}</Button>
            ))}
          </div>
          <p className="mt-2 text-xs text-subtle">{parseFloat(adj) > 0 && parseFloat(adj) < 100 ? "Only sample prices move. Prices you've set yourself stay as they are, and samples still count as samples on quotes." : "Type a percentage (1–99) to turn these on."}</p>
          {shift !== 0 && (
            <div className="mt-2 flex items-center justify-between gap-3 text-sm">
              <span className="text-mute">Sample prices are {Math.abs(shift)}% {shift > 0 ? "above" : "below"} the defaults.</span>
              <button type="button" className="min-h-11 font-semibold text-hat-ink underline underline-offset-2" onClick={() => setSampleFactor(1)}>Reset</button>
            </div>
          )}
        </section>
        {groups.map((g) => (
          <section key={g}>
            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">{g}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {PRICE_ITEMS.filter((p) => p.group === g).map((p) => {
                const mine = custom[p.key] !== undefined;
                return (
                  <li key={p.key} className={`flex items-center gap-3 py-3 pr-4 ${mine ? "border-l-4 border-l-hat pl-3" : "pl-4"}`}>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{p.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-subtle">
                        per {p.unit} {mine && <Pill tone="good">Yours</Pill>}
                      </div>
                    </div>
                    <div className="w-32 shrink-0">
                      <NumberField compact hideLabel prefix="$" label={`${p.name} price per ${p.unit}`}
                        value={drafts[p.key] ?? (mine ? String(custom[p.key]) : "")} placeholder={(samples[p.key] ?? p.example).toFixed(2)}
                        onBlur={() => {
                          if (drafts[p.key] === "") setCustom((c) => { const next = { ...c }; delete next[p.key]; return next; });
                          setDrafts((d) => { const n = { ...d }; delete n[p.key]; return n; });
                        }}
                        onChange={(v) => {
                          // Keep what's typed while typing; only save a real price (0 or more). An empty box goes back to the sample price.
                          setDrafts((d) => ({ ...d, [p.key]: v }));
                          const num = parseFloat(v);
                          if (Number.isFinite(num) && num >= 0) setCustom((c) => ({ ...c, [p.key]: Math.min(num, 1e6) }));
                        }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <section className="rounded-2xl border border-line bg-surface p-4">
          <div className="font-semibold">Work on your prices in a spreadsheet</div>
          <p className="mt-1 text-[13px] leading-relaxed text-mute">Download the list, fill in the &ldquo;Your price&rdquo; column (or paste your supplier&apos;s list with item names and prices), then import it. Blank prices stay as samples.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button size="md" variant="secondary" onClick={() => downloadBlob(new Blob([pricesToCsv(custom, samples)], { type: "text/csv" }), "Hard Hat Estimator prices.csv")}>
              <Download className="h-5 w-5" />Download
            </Button>
            <Button size="md" variant="secondary" onClick={() => fileRef.current?.click()}>Import</Button>
          </div>
          <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" aria-label="Import a price list" onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            if (f.size > 500_000) { setMsg("That file is too big for a price list."); return; }
            const { prices, matched, skipped } = csvToPrices(await f.text());
            if (!matched) { setMsg("No prices matched. Use the downloaded list, or a list with item names and prices."); return; }
            if (!confirm(`Update ${matched} price${matched === 1 ? "" : "s"}${skipped ? ` (${skipped} row${skipped === 1 ? "" : "s"} skipped)` : ""}?`)) return;
            setCustom((c) => ({ ...c, ...prices }));
            setMsg(`Updated ${matched} price${matched === 1 ? "" : "s"}.`);
          }} />
          <p role="status" className="mt-2 text-sm text-mute empty:hidden">{msg}</p>
        </section>
        {setCount > 0 && (
          <Button variant="secondary" onClick={() => confirm("Clear all your prices and go back to sample prices?") && setCustom({})}>
            Reset to sample prices
          </Button>
        )}
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
