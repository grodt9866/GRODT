"use client";
import { useMemo, useRef, useState } from "react";
import { csvToPrices, pricesToCsv } from "@/lib/priceCsv";
import { downloadBlob } from "@/lib/pdf";
import { PRICE_GROUPS, PRICE_ITEMS, cleanMyItem, matchesSearch, priceProducts, type MyItem, type PriceItem, type PriceProduct } from "@/lib/prices";
import { usePrices } from "@/lib/usePrices";
import { useStored } from "@/lib/storage";
import type { PriceBook } from "@/lib/calc/pricing";
import { Button, Footer, NumberField, Page, Pill, TabBar, TopBar } from "@/components/ui";
import { ChevronDown, Close, Download, Info, Plus, Search, Trash } from "@/components/icons";

const PRODUCTS = priceProducts();
const field = "h-11 w-full min-w-0 rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]";

/** Price box for a built-in item: blank = sample price. */
function PriceInput({ item, custom, samples, setCustom }: { item: PriceItem; custom: PriceBook; samples: PriceBook; setCustom: (f: (c: PriceBook) => PriceBook) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const mine = custom[item.key] !== undefined;
  return (
    <NumberField compact hideLabel prefix="$" label={`${item.name} price per ${item.unit}`}
      value={draft ?? (mine ? String(custom[item.key]) : "")} placeholder={(samples[item.key] ?? item.example).toFixed(2)}
      onBlur={() => {
        if (draft === "") setCustom((c) => { const next = { ...c }; delete next[item.key]; return next; });
        setDraft(null);
      }}
      onChange={(v) => {
        // Keep what's typed while typing; only save a real price (0 or more). An empty box goes back to the sample price.
        setDraft(v);
        const num = parseFloat(v);
        if (Number.isFinite(num) && num >= 0) setCustom((c) => ({ ...c, [item.key]: Math.min(num, 1e6) }));
      }} />
  );
}

/** Add or edit one of your own sizes or materials. */
function MyItemForm({ start, askProduct, onSave, onCancel, onDelete }: { start: Partial<MyItem>; askProduct: boolean; onSave: (m: MyItem) => void; onCancel: () => void; onDelete?: () => void }) {
  const [f, setF] = useState({ product: start.product ?? "", size: start.size ?? "", unit: start.unit ?? "ea", price: start.price !== undefined ? String(start.price) : "" });
  const ok = cleanMyItem({ ...start, ...f, price: f.price === "" ? NaN : Number(f.price) });
  return (
    <div className="mt-2 rounded-xl border border-hat/40 bg-hat/5 p-3">
      {askProduct && (
        <label className="mb-2 flex flex-col"><span className="mb-1 text-xs font-medium text-mute">Material</span>
          <input className={field} value={f.product} maxLength={80} placeholder="e.g. Drywall sheet, 1/4&quot; flexible" onChange={(e) => setF({ ...f, product: e.target.value })} /></label>
      )}
      <div className="grid grid-cols-[1.3fr_1fr_1.2fr] gap-2">
        <label className="flex min-w-0 flex-col"><span className="mb-1 text-xs font-medium text-mute">Size</span>
          <input className={field} value={f.size} maxLength={40} placeholder="4×14" onChange={(e) => setF({ ...f, size: e.target.value })} /></label>
        <label className="flex min-w-0 flex-col"><span className="mb-1 text-xs font-medium text-mute">Per</span>
          <input className={field} value={f.unit} maxLength={20} placeholder="sheet" onChange={(e) => setF({ ...f, unit: e.target.value })} /></label>
        <label className="flex min-w-0 flex-col"><span className="mb-1 text-xs font-medium text-mute">Price</span>
          <span className="relative"><span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle">$</span>
            <input className={`${field} tnum pl-6`} type="number" inputMode="decimal" min={0} step="any" value={f.price} placeholder="0.00" onChange={(e) => setF({ ...f, price: e.target.value })} /></span></label>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="md" className="flex-1" disabled={!ok} onClick={() => ok && onSave(ok)}>Save</Button>
        <Button size="md" variant="secondary" onClick={onCancel}>Cancel</Button>
        {onDelete && <Button size="md" variant="danger" onClick={onDelete}><Trash className="h-4 w-4" /></Button>}
      </div>
    </div>
  );
}

function ProductRow({ p, mine, q, custom, samples, setCustom, saveMine, removeMine }: {
  p: PriceProduct; mine: MyItem[]; q: string; custom: PriceBook; samples: PriceBook;
  setCustom: (f: (c: PriceBook) => PriceBook) => void; saveMine: (m: MyItem) => void; removeMine: (id: string) => void;
}) {
  // Options: built-in sizes, then your own sizes of this product.
  const options = [...p.items.map((it) => ({ id: it.key, label: it.option ?? it.unit, it })), ...mine.map((m) => ({ id: `my:${m.id}`, label: `${m.size || m.unit} (yours)`, m }))];
  const hit = q ? options.find((o) => ("it" in o && o.it ? matchesSearch(q, o.it.name, o.label) : matchesSearch(q, p.name, o.label))) : undefined;
  const [sel, setSel] = useState<string>(hit?.id ?? options[0].id);
  const [editing, setEditing] = useState<"add" | "edit" | null>(null);
  const cur = options.find((o) => o.id === sel) ?? options[0];
  const it = "it" in cur ? cur.it : undefined;
  const my = "m" in cur ? cur.m : undefined;
  const yours = p.items.filter((x) => custom[x.key] !== undefined).length + mine.length;
  const unit = it?.unit ?? my?.unit ?? p.items[0]?.unit ?? "ea";
  return (
    <li className={`py-3 pr-4 ${yours ? "border-l-4 border-l-hat pl-3" : "pl-4"}`}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="font-medium leading-snug">{p.name}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-subtle">
            per {unit}{options.length > 1 ? ` · ${options.length} ${(p.optionLabel ?? "size").toLowerCase()}s` : ""} {yours > 0 && <Pill tone="good">{yours} yours</Pill>}
          </div>
        </div>
        <div className="w-32 shrink-0">
          {it ? <PriceInput key={it.key} item={it} custom={custom} samples={samples} setCustom={setCustom} />
            : my && <button type="button" onClick={() => setEditing("edit")} className="flex h-11 w-full items-center justify-between rounded-xl border border-line bg-ink px-3 tnum" aria-label={`Edit ${p.name}, ${my.size}`}><span className="text-subtle">$</span>{my.price.toFixed(2)}</button>}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{p.optionLabel ?? "Size"} of {p.name}</span>
          <select value={cur.id} onChange={(e) => { setSel(e.target.value); setEditing(null); }}
            className="h-10 w-full appearance-none rounded-lg border border-line bg-surface-2 pl-3 pr-8 text-sm font-semibold">
            {options.map((o) => <option key={o.id} value={o.id}>{p.optionLabel ?? "Size"}: {o.label}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
        </label>
        {my
          ? <button type="button" onClick={() => setEditing("edit")} className="h-10 shrink-0 rounded-lg px-3 text-sm font-semibold text-hat-ink active:bg-surface-2">Edit size</button>
          : <button type="button" onClick={() => setEditing("add")} className="flex h-10 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-hat-ink active:bg-surface-2"><Plus className="h-4 w-4" />Add a size</button>}
      </div>
      {editing === "add" && (
        <MyItemForm start={{ group: p.group, product: p.name, unit }} askProduct={false} onCancel={() => setEditing(null)}
          onSave={(m) => { saveMine(m); setSel(`my:${m.id}`); setEditing(null); }} />
      )}
      {editing === "edit" && my && (
        <MyItemForm start={my} askProduct={false} onCancel={() => setEditing(null)} onSave={(m) => { saveMine(m); setEditing(null); }}
          onDelete={() => { if (confirm(`Delete ${p.name}, ${my.size || my.unit}?`)) { removeMine(my.id); setSel(options[0].id); setEditing(null); } }} />
      )}
    </li>
  );
}

export default function PricesPage() {
  const { custom, setCustom, usingExamples, samples, sampleFactor, setSampleFactor } = usePrices();
  const shift = Math.round((sampleFactor - 1) * 1000) / 10;
  const [adj, setAdj] = useState("");
  const [mine, setMine] = useStored<MyItem[]>("price-my-items", []);
  const [open, setOpen] = useStored<string[]>("prices-open", []);
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState<string | null>(null);
  const saveMine = (m: MyItem) => setMine((xs) => (xs.some((x) => x.id === m.id) ? xs.map((x) => (x.id === m.id ? m : x)) : [...xs, m]));
  const removeMine = (id: string) => setMine((xs) => xs.filter((x) => x.id !== id));
  const groups = useMemo(() => [...PRICE_GROUPS, ...new Set([...mine.map((m) => m.group), "Other"].filter((g) => !PRICE_GROUPS.includes(g)))], [mine]);
  /** Your own materials that aren't a size of a built-in product get their own rows. */
  const ownProducts = useMemo(() => {
    const builtIn = new Set(PRODUCTS.map((p) => `${p.group}|${p.name}`));
    const rows: PriceProduct[] = [];
    for (const m of mine) {
      if (builtIn.has(`${m.group}|${m.product}`) || rows.some((r) => r.group === m.group && r.name === m.product)) continue;
      rows.push({ group: m.group, name: m.product, optionLabel: "Size", items: [] });
    }
    return rows;
  }, [mine]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const setCount = PRICE_ITEMS.filter((p) => custom[p.key] !== undefined).length;

  return (
    <>
      <TopBar title="Prices" back={null} action={<span className="pr-3 text-xs text-subtle tnum">{setCount} of {PRICE_ITEMS.length} set</span>} />
      <Page>
        <div className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-10 -mx-4 bg-ink/95 px-4 pb-2 pt-1 backdrop-blur">
          <label className="relative block">
            <span className="sr-only">Search materials</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search materials: 4x12, Type X, shingles…"
              className="h-12 w-full rounded-2xl border border-line bg-surface pl-11 pr-11 text-base outline-none placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]" />
            {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-subtle active:bg-surface-2"><Close className="h-4 w-4" /></button>}
          </label>
        </div>
        {!q && usingExamples && (
          <div className="flex gap-3 rounded-2xl border border-hat/30 bg-hat/10 p-4">
            <Info className="h-5 w-5 shrink-0 text-hat-ink" />
            <div>
              <p className="font-semibold">Add your supplier&apos;s prices for a bid-ready total.</p>
              <p className="mt-1 text-sm text-mute">Until you do, the grey sample prices are used. You can also move all the sample prices up or down at once below. Your prices stay on this device.</p>
            </div>
          </div>
        )}
        {!q && <section className="rounded-2xl border border-line bg-surface p-4">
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
        </section>}
        {groups.map((g) => {
          const rows = [...PRODUCTS, ...ownProducts].filter((p) => p.group === g).filter((p) => {
            const own = mine.filter((m) => m.group === g && m.product === p.name);
            return !q || matchesSearch(q, g, p.name, ...p.items.map((i) => `${i.name} ${i.option ?? ""} ${i.unit}`), ...own.map((m) => `${m.size} ${m.unit}`));
          });
          if (q && rows.length === 0) return null;
          const isOpen = Boolean(q) || open.includes(g);
          const yours = PRICE_ITEMS.filter((p) => p.group === g && custom[p.key] !== undefined).length + mine.filter((m) => m.group === g).length;
          return (
            <section key={g} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? open.filter((x) => x !== g) : [...open, g])}
                className="flex min-h-14 w-full items-center gap-3 px-4 text-left active:bg-surface-2">
                <span className="flex-1"><span className="block font-semibold">{g}</span>
                  <span className="block text-xs text-subtle">{rows.length} {rows.length === 1 ? "material" : "materials"}{yours ? ` · ${yours} with your price` : ""}</span></span>
                <ChevronDown className={`h-5 w-5 text-subtle transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <>
                  <ul className="divide-y divide-line border-t border-line">
                    {rows.map((p) => (
                      <ProductRow key={`${p.group}|${p.name}|${q ? "q" : ""}`} p={p} q={q} custom={custom} samples={samples} setCustom={setCustom}
                        mine={mine.filter((m) => m.group === g && m.product === p.name)} saveMine={saveMine} removeMine={removeMine} />
                    ))}
                  </ul>
                  <div className="border-t border-line px-4 py-3">
                    {adding === g
                      ? <MyItemForm start={{ group: g }} askProduct onCancel={() => setAdding(null)} onSave={(m) => { saveMine(m); setAdding(null); }} />
                      : <button type="button" onClick={() => setAdding(g)} className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-hat-ink"><Plus className="h-4 w-4" />Add a material to {g}</button>}
                  </div>
                </>
              )}
            </section>
          );
        })}
        {q && !groups.some((g) => [...PRODUCTS, ...ownProducts].some((p) => p.group === g && matchesSearch(q, g, p.name, ...p.items.map((i) => `${i.name} ${i.option ?? ""}`))) || mine.some((m) => m.group === g && matchesSearch(q, m.product, m.size))) && (
          <div className="rounded-2xl border border-dashed border-line p-5 text-center text-sm text-mute">
            Nothing matches &ldquo;{q}&rdquo;.
            <button type="button" className="mt-2 block w-full font-semibold text-hat-ink" onClick={() => { setAdding("Other"); setQ(""); setOpen([...open, "Other"]); }}>Add it as your own material</button>
          </div>
        )}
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
