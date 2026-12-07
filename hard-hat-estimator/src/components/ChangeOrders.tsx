"use client";
import { useState } from "react";
import type { BusinessInfo } from "@/lib/business";
import { newId, type ChangeOrder, type Job } from "@/lib/jobs";
import { changeOrderFileName, makeChangeOrderPdf, sharePdf } from "@/lib/pdf";
import { MAX_INPUT } from "@/lib/calc/util";
import { Button, Card, IconButton, Label, NumberField, Segmented, TextField, money } from "./ui";
import { Plus, Share, Trash } from "./icons";

/** Priced scope changes after the quote went out, each with its own signable PDF. */
export default function ChangeOrders({ job, business, original, current, onChange, onToast }: {
  job: Job; business: BusinessInfo; original: number; /** Today's bid price, to flag edits made after sending. */ current?: number;
  onChange: (next: ChangeOrder[]) => void; onToast: (msg: string) => void;
}) {
  const list = job.changeOrders ?? [];
  const [form, setForm] = useState<{ title: string; description: string; amount: string; credit: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const total = original + list.reduce((s, c) => s + c.amount, 0);

  const save = () => {
    if (!form) return;
    const amt = Math.min(Math.abs(parseFloat(form.amount) || 0), MAX_INPUT);
    if (!form.title.trim()) { alert("Give the change a short name, like \"Add closet\"."); return; }
    const co: ChangeOrder = {
      id: newId(), number: list.reduce((m, c) => Math.max(m, c.number), 0) + 1,
      title: form.title.trim(), description: form.description.trim(), amount: form.credit ? -amt : amt, createdAt: new Date().toISOString(),
    };
    onChange([...list, co]);
    setForm(null);
    onToast(`Change order #${co.number} saved`);
  };

  const send = async (co: ChangeOrder) => {
    setBusy(true);
    try {
      const prior = list.filter((c) => c.number < co.number).reduce((s, c) => s + c.amount, 0);
      const blob = await makeChangeOrderPdf({ job, business, co, original, prior });
      const r = await sharePdf(blob, changeOrderFileName(job, co), `Change order #${co.number}`, `Change order #${co.number} for ${job.name}: ${co.title}`);
      if (r === "downloaded") onToast("PDF downloaded");
    } finally { setBusy(false); }
  };

  return (
    <Card id="change-orders">
      <Label right={list.length > 0 ? <span className="tnum text-sm font-semibold">{money(total)}</span> : undefined}>Change orders</Label>
      {current !== undefined && Math.abs(current - original) >= 0.01 && (
        <p className="mb-3 rounded-xl border border-hat/50 bg-hat/10 p-3 text-sm">
          The bid is now {money(current)}, but the quote you sent said {money(original)}. Send the quote again, or price the difference as a change order.
        </p>
      )}
      <p className="-mt-1 mb-3 text-xs leading-relaxed text-subtle">Scope changed after the quote went out? Price the change here and send it for a signature. The original quote stays as it was.</p>
      {list.length > 0 && (
        <ul className="mb-3 divide-y divide-line rounded-xl border border-line">
          <li className="flex items-center justify-between px-3 py-2 text-sm text-mute"><span>Original quote</span><span className="tnum">{money(original)}</span></li>
          {list.map((co) => (
            <li key={co.id} className="flex items-center gap-2 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">#{co.number} {co.title}</div>
                <div className="text-xs text-subtle">{new Date(co.createdAt).toLocaleDateString()}</div>
              </div>
              <span className="tnum text-sm font-semibold">{co.amount < 0 ? "−" : "+"}{money(Math.abs(co.amount))}</span>
              <IconButton label={`Send change order ${co.number}`} onClick={() => send(co)}><Share className="h-5 w-5" /></IconButton>
              <IconButton label={`Delete change order ${co.number}`} onClick={() => { if (confirm(`Delete change order #${co.number}?`)) onChange(list.filter((c) => c.id !== co.id)); }}><Trash className="h-5 w-5" /></IconButton>
            </li>
          ))}
          <li className="flex items-center justify-between px-3 py-2 text-sm font-bold"><span>Contract total</span><span className="tnum">{money(total)}</span></li>
        </ul>
      )}
      {form ? (
        <div className="flex flex-col gap-3">
          <TextField label="What's changing" placeholder="Add closet in bedroom 2" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
          <TextField label="Details for the client (optional)" multiline value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
          <Segmented label="Type" value={form.credit} options={[{ value: false, label: "Adds to price" }, { value: true, label: "Credit" }]} onChange={(v) => setForm({ ...form, credit: v })} />
          <NumberField label="Price of the change" prefix="$" value={form.amount} onChange={(v) => setForm({ ...form, amount: v })} hint="What the client pays for this change, including your labor and markup." />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" size="md" onClick={() => setForm(null)}>Cancel</Button>
            <Button size="md" onClick={save} disabled={busy}>Save</Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" size="md" onClick={() => setForm({ title: "", description: "", amount: "", credit: false })}><Plus className="h-5 w-5" />Add a change order</Button>
      )}
    </Card>
  );
}
