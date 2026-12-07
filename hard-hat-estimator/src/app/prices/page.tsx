"use client";
import { PRICE_ITEMS } from "@/lib/prices";
import { usePrices } from "@/lib/usePrices";
import { Button, Footer, NumberField, Page, Pill, TabBar, TopBar } from "@/components/ui";
import { Info } from "@/components/icons";

const groups = [...new Set(PRICE_ITEMS.map((p) => p.group))];

export default function PricesPage() {
  const { custom, setCustom, usingExamples } = usePrices();
  const setCount = PRICE_ITEMS.filter((p) => custom[p.key] !== undefined).length;

  return (
    <>
      <TopBar title="Prices" back={null} action={<span className="pr-3 text-xs text-subtle tnum">{setCount}/{PRICE_ITEMS.length} set</span>} />
      <Page>
        {usingExamples && (
          <div className="flex gap-3 rounded-2xl border border-hat/30 bg-hat/10 p-4">
            <Info className="h-5 w-5 shrink-0 text-hat-ink" />
            <div>
              <p className="font-semibold">Example prices — enter your supplier&apos;s.</p>
              <p className="mt-1 text-sm text-mute">Blank fields use the example price shown in grey. Your prices stay on this device.</p>
            </div>
          </div>
        )}
        {groups.map((g) => (
          <section key={g}>
            <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-mute">{g}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {PRICE_ITEMS.filter((p) => p.group === g).map((p) => {
                const mine = custom[p.key] !== undefined;
                return (
                  <li key={p.key} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{p.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-subtle">
                        per {p.unit} {mine ? <Pill tone="good">Yours</Pill> : <Pill>Example</Pill>}
                      </div>
                    </div>
                    <div className="w-32 shrink-0">
                      <NumberField compact hideLabel prefix="$" label={`${p.name} price per ${p.unit}`}
                        value={mine ? String(custom[p.key]) : ""} placeholder={p.example.toFixed(2)}
                        onChange={(v) =>
                          setCustom((c) => {
                            const next = { ...c };
                            const num = parseFloat(v);
                            if (v === "" || !Number.isFinite(num)) delete next[p.key];
                            else next[p.key] = num;
                            return next;
                          })
                        } />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {setCount > 0 && (
          <Button variant="secondary" onClick={() => confirm("Clear all your prices and go back to example prices?") && setCustom({})}>
            Reset to example prices
          </Button>
        )}
        <Footer />
      </Page>
      <TabBar />
    </>
  );
}
