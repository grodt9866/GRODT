"use client";
import { PRICE_ITEMS } from "@/lib/prices";
import { usePrices } from "@/lib/usePrices";
import { Button, Card, Footer, NumberField, SectionTitle, TopBar } from "@/components/ui";

const groups = [...new Set(PRICE_ITEMS.map((p) => p.group))];

export default function PricesPage() {
  const { custom, setCustom, usingExamples } = usePrices();

  return (
    <>
      <TopBar title="Prices" />
      <main className="flex flex-col gap-4 p-3">
        {usingExamples && (
          <div className="rounded-xl bg-hat px-4 py-3 font-bold text-black">
            Example prices — enter your supplier&apos;s.
            <p className="text-sm font-medium">Anything you leave blank uses the EXAMPLE price shown in grey.</p>
          </div>
        )}
        {groups.map((g) => (
          <Card key={g}>
            <SectionTitle>{g}</SectionTitle>
            <div className="grid grid-cols-1 gap-3">
              {PRICE_ITEMS.filter((p) => p.group === g).map((p) => (
                <div key={p.key}>
                  <NumberField label={`${p.name} — $ per ${p.unit}`} unit={`/ ${p.unit}`}
                    value={custom[p.key] !== undefined ? String(custom[p.key]) : ""}
                    placeholder={`${p.example.toFixed(2)} (example)`}
                    onChange={(v) =>
                      setCustom((c) => {
                        const next = { ...c };
                        const num = parseFloat(v);
                        if (v === "" || !Number.isFinite(num)) delete next[p.key];
                        else next[p.key] = num;
                        return next;
                      })
                    } />
                  <div className="mt-1 text-xs text-mute">
                    {custom[p.key] !== undefined ? "Your price" : `Using EXAMPLE price $${p.example.toFixed(2)}`}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
        <Button variant="ghost" onClick={() => confirm("Clear all your prices and go back to example prices?") && setCustom({})}>
          Clear my prices
        </Button>
      </main>
      <Footer />
    </>
  );
}
