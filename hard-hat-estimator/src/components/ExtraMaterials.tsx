"use client";
import { useMemo, useState } from "react";
import { newId, type ExtraMaterial } from "@/lib/jobs";
import { MAX_INPUT } from "@/lib/calc/util";
import { PRICE_ITEMS, matchesSearch, myItemName, type MyItem } from "@/lib/prices";
import { usePrices } from "@/lib/usePrices";
import { useStored } from "@/lib/storage";
import { IconButton, money } from "./ui";
import { Close, Plus, Search } from "./icons";

/** Search your price list (your own sizes first) and add a line with its unit and price. */
function PriceListPicker({ onPick, onClose }: { onPick: (x: { name: string; unit: string; price: number }) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [mine] = useStored<MyItem[]>("price-my-items", []);
  const { prices } = usePrices();
  const all = useMemo(() => [
    ...mine.map((m) => ({ id: m.id, name: myItemName(m), unit: m.unit, price: m.price, group: m.group, yours: true })),
    ...PRICE_ITEMS.map((p) => ({ id: p.key, name: p.name, unit: p.unit, price: prices[p.key] ?? p.example, group: p.group, yours: false })),
  ], [mine, prices]);
  const hits = all.filter((x) => matchesSearch(q, x.name, x.group, x.unit)).slice(0, 8);
  return (
    <div className="mb-3 rounded-xl border border-line p-2">
      <label className="relative block">
        <span className="sr-only">Search your price list</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your price list" className={`${box} pl-9`} />
      </label>
      <ul className="mt-1 divide-y divide-line">
        {hits.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => onPick(x)} className="flex min-h-11 w-full items-center gap-2 px-1 py-2 text-left text-sm active:bg-surface-2">
              <span className="min-w-0 flex-1"><span className="font-medium">{x.name}</span>{x.yours && <span className="ml-1.5 text-xs text-hat-ink">yours</span>}<span className="block text-xs text-subtle">{x.group}</span></span>
              <span className="tnum text-subtle">{money(x.price)}/{x.unit}</span>
            </button>
          </li>
        ))}
        {hits.length === 0 && <li className="px-1 py-2 text-sm text-mute">No match. Add it on the Prices tab, or type it in below.</li>}
      </ul>
      <button type="button" onClick={onClose} className="mt-1 h-9 px-1 text-sm font-semibold text-mute">Close</button>
    </div>
  );
}

const box = "h-11 w-full min-w-0 rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]";

/** Hand-entered materials (anything the calculators don't cover), saved on the job and taxed like other materials. */
export default function ExtraMaterials({ extras, onChange }: { extras: ExtraMaterial[]; onChange: (next: ExtraMaterial[]) => void }) {
  // Keep what's typed (e.g. "1.") until the field loses focus.
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState(false);
  const set = (id: string, patch: Partial<ExtraMaterial>) => onChange(extras.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const num = (e: ExtraMaterial, k: "qty" | "price", label: string, prefix?: string) => {
    const key = `${e.id}:${k}`;
    return (
      <label className="flex min-w-0 flex-col">
        <span className="mb-1 text-xs font-medium text-mute">{label}</span>
        <span className="relative">
          {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle">{prefix}</span>}
          <input type="number" inputMode="decimal" min={0} step="any" className={`${box} tnum ${prefix ? "pl-6" : ""}`}
            aria-label={`${label} for ${e.name || "this material"}`}
            value={draft[key] ?? (e[k] ? String(e[k]) : "")} placeholder="0"
            onChange={(ev) => {
              setDraft((d) => ({ ...d, [key]: ev.target.value }));
              const v = parseFloat(ev.target.value);
              set(e.id, { [k]: Number.isFinite(v) && v > 0 ? Math.min(v, MAX_INPUT) : 0 });
            }}
            onBlur={() => setDraft((d) => { const rest = { ...d }; delete rest[key]; return rest; })} />
        </span>
      </label>
    );
  };

  return (
    <div className="border-t border-line px-4 py-3">
      <div className="mb-2 text-xs text-subtle">Other materials (anything the calculators don&apos;t cover)</div>
      {extras.length > 0 && (
        <ul className="mb-3 flex flex-col gap-3">
          {extras.map((e) => (
            <li key={e.id} className="rounded-xl border border-line p-3">
              <div className="flex items-end gap-2">
                <label className="flex min-w-0 flex-1 flex-col">
                  <span className="mb-1 text-xs font-medium text-mute">Material</span>
                  <input className={box} value={e.name} maxLength={120} placeholder="e.g. Vanity, R-13 batts" onChange={(ev) => set(e.id, { name: ev.target.value })} />
                </label>
                <IconButton label={`Remove ${e.name || "this material"}`} onClick={() => onChange(extras.filter((x) => x.id !== e.id))}>
                  <Close className="h-4 w-4" />
                </IconButton>
              </div>
              <div className="mt-2 grid grid-cols-[1fr_1fr_1.3fr] gap-2">
                {num(e, "qty", "Qty")}
                <label className="flex min-w-0 flex-col">
                  <span className="mb-1 text-xs font-medium text-mute">Unit</span>
                  <input className={box} value={e.unit} maxLength={20} placeholder="ea" onChange={(ev) => set(e.id, { unit: ev.target.value })} />
                </label>
                {num(e, "price", "Price each", "$")}
              </div>
              {e.qty > 0 && e.price > 0 && <div className="mt-1.5 text-right text-xs text-subtle tnum">{money(Math.round(e.qty * e.price * 100) / 100)}</div>}
            </li>
          ))}
        </ul>
      )}
      {picking && <PriceListPicker onClose={() => setPicking(false)} onPick={(x) => { onChange([...extras, { id: newId(), name: x.name, qty: 1, unit: x.unit, price: x.price }]); setPicking(false); }} />}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onChange([...extras, { id: newId(), name: "", qty: 1, unit: "ea", price: 0 }])}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-2 pl-2.5 pr-3.5 text-sm font-medium active:border-hat/60">
          <Plus className="h-4 w-4 text-hat-ink" />Add a material
        </button>
        {!picking && <button type="button" onClick={() => setPicking(true)}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface-2 pl-2.5 pr-3.5 text-sm font-medium active:border-hat/60">
          <Search className="h-4 w-4 text-hat-ink" />From my price list
        </button>}
      </div>
    </div>
  );
}
