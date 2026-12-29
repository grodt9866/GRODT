"use client";
import { useState } from "react";
import { newId, type PaymentStep } from "@/lib/jobs";
import { IconButton } from "./ui";
import { Close, Plus } from "./icons";

const box = "h-11 w-full min-w-0 rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]";

/** Progress payments between the deposit and the final payment (remodel draws). */
export default function PaymentSteps({ steps, depositPct, onChange }: { steps: PaymentStep[]; depositPct: number; onChange: (next: PaymentStep[]) => void }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const set = (id: string, patch: Partial<PaymentStep>) => onChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const used = (depositPct || 0) + steps.reduce((t, s) => t + (s.pct || 0), 0);
  return (
    <div className="col-span-2 flex flex-col gap-2">
      {steps.map((s, i) => (
        <div key={s.id} className="grid grid-cols-[1fr_5.5rem_2.75rem] items-end gap-2">
          <label className="flex min-w-0 flex-col">
            <span className="mb-1 text-xs font-medium text-mute">Payment {i + 2} due when</span>
            <input className={box} value={s.name} placeholder="Rough-in passes inspection" maxLength={120} onChange={(e) => set(s.id, { name: e.target.value })} />
          </label>
          <label className="flex min-w-0 flex-col">
            <span className="mb-1 text-xs font-medium text-mute">% of bid</span>
            <input type="number" inputMode="decimal" min={0} max={100} step="any" className={`${box} tnum`} aria-label={`Percent due for payment ${i + 2}`}
              value={draft[s.id] ?? (s.pct ? String(s.pct) : "")} placeholder="0"
              onChange={(e) => { setDraft((d) => ({ ...d, [s.id]: e.target.value })); const v = parseFloat(e.target.value); set(s.id, { pct: Number.isFinite(v) && v > 0 ? Math.min(v, 100) : 0 }); }}
              onBlur={() => setDraft((d) => { const r = { ...d }; delete r[s.id]; return r; })} />
          </label>
          <IconButton label={`Remove payment ${i + 2}`} onClick={() => onChange(steps.filter((x) => x.id !== s.id))}><Close className="h-5 w-5" /></IconButton>
        </div>
      ))}
      {used > 100 && <p className="text-xs font-medium text-bad">Payments add up to {Math.round(used)}%. Anything past 100% is left off the quote.</p>}
      {steps.length < 6 && (
        <button type="button" onClick={() => onChange([...steps, { id: newId(), name: "", pct: 0 }])}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold active:bg-ink">
          <Plus className="h-4 w-4" />Add a progress payment
        </button>
      )}
      <p className="text-xs leading-relaxed text-subtle">{steps.length ? "Whatever is left is due on completion." : "Remodels often bill in draws: deposit, rough-in, drywall, final."}</p>
    </div>
  );
}
