"use client";
import { useState } from "react";
import type { BusinessInfo } from "@/lib/business";
import type { Job, JobStatus } from "@/lib/jobs";
import {
  STATUS_LABEL, TERMS, draftInvoice, dueFor, invoiceStatus, invoiceTotals, jobBilling, lineAmount, nextNumber, scheduleRows,
  type Invoice, type InvoiceKind, type InvoiceLine, type InvoiceStatus, type Terms,
} from "@/lib/invoice";
import { downloadBlob, invoiceFileName, makeInvoicePdf, sharePdf } from "@/lib/pdf";
import { readJSON, writeJSON } from "@/lib/storage";
import { Button, Card, Label, Pill, SelectField, TextField, money } from "./ui";
import { Close, Download, Plus, Share, Trash } from "./icons";

const today = () => new Date().toISOString().slice(0, 10);
const rid = () => Math.random().toString(36).slice(2, 10);
const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const box = "h-11 w-full min-w-0 rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]";
const KIND_LABEL: Record<InvoiceKind, string> = { deposit: "Deposit", progress: "Progress", final: "Final", custom: "Invoice" };
const METHODS = ["Check", "Zelle", "Venmo", "Cash", "Card", "ACH / bank transfer", "Other"];
const tone = (s: InvoiceStatus) => (s === "paid" ? "good" : s === "overdue" ? "hat" : "neutral") as "good" | "hat" | "neutral";

/** Number field that keeps what's typed (e.g. "12.") until it leaves focus. */
function Num({ label, value, onChange, prefix, className = "" }: { label: string; value: number; onChange: (n: number) => void; prefix?: string; className?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className={`flex min-w-0 flex-col ${className}`}>
      <span className="mb-1 text-xs font-medium text-mute">{label}</span>
      <span className="relative">
        {prefix && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle">{prefix}</span>}
        <input type="number" inputMode="decimal" step="any" className={`${box} tnum ${prefix ? "pl-6" : ""}`} value={draft ?? (value ? String(value) : "")} placeholder="0"
          onChange={(e) => { setDraft(e.target.value); const n = parseFloat(e.target.value); onChange(Number.isFinite(n) ? Math.max(-1e7, Math.min(1e7, n)) : 0); }}
          onBlur={() => setDraft(null)} />
      </span>
    </label>
  );
}

function Editor({ job, business, inv, billing, save, remove, close, onToast }: {
  job: Job; business: BusinessInfo; inv: Invoice; billing: ReturnType<typeof jobBilling>;
  save: (i: Invoice) => void; remove: () => void; close: () => void; onToast: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const t = invoiceTotals(inv);
  const [pay, setPay] = useState({ date: today(), amount: Math.max(0, t.balance), method: "Check" });
  const setLine = (id: string, patch: Partial<InvoiceLine>) => save({ ...inv, lines: inv.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const status = invoiceStatus(inv, today());
  const pdf = () => makeInvoicePdf({ job, business, invoice: inv, billing });
  const ready = () => {
    if (!(t.total > 0)) { alert("This invoice comes to $0. Add an amount first."); return false; }
    if (!job.client.trim() && !confirm("There's no client name on this job. Send the invoice anyway?")) return false;
    return true;
  };
  const markSent = () => { if (!inv.sentAt) save({ ...inv, sentAt: new Date().toISOString() }); };
  const onPdf = async () => { if (!ready()) return; setBusy(true); try { downloadBlob(await pdf(), invoiceFileName(job, inv.number)); markSent(); } finally { setBusy(false); } };
  const onShare = async () => {
    if (!ready()) return;
    setBusy(true);
    try {
      const r = await sharePdf(await pdf(), invoiceFileName(job, inv.number), `Invoice ${inv.number}`,
        `Invoice ${inv.number} for ${job.name}: ${money(t.balance)} ${inv.terms === "receipt" ? "due on receipt" : `due ${fmt(inv.due)}`}.${business.name ? ` Thank you, ${business.name}` : ""}`);
      if (r !== "cancelled") markSent();
      if (r === "downloaded") onToast("PDF downloaded");
    } finally { setBusy(false); }
  };
  const view = async () => {
    const w = window.open("", "_blank");
    const url = URL.createObjectURL(await pdf());
    if (w) w.location.href = url; else downloadBlob(await pdf(), invoiceFileName(job, inv.number));
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-mute">{KIND_LABEL[inv.kind]} invoice</div>
          <div className="display text-2xl leading-tight">{inv.number}</div>
        </div>
        <div className="flex items-center gap-2"><Pill tone={tone(status)}>{STATUS_LABEL[status]}</Pill>
          <button type="button" aria-label="Close invoice" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full text-mute active:bg-surface-2"><Close className="h-5 w-5" /></button></div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="flex flex-col"><span className="mb-1 text-xs font-medium text-mute">Invoice date</span>
          <input type="date" className={box} value={inv.issued} onChange={(e) => { const issued = e.target.value || today(); save({ ...inv, issued, due: dueFor(issued, inv.terms) }); }} /></label>
        <SelectField label="Payment terms" value={inv.terms} options={TERMS.map((x) => ({ value: x.value, label: x.label }))}
          onChange={(v: Terms) => save({ ...inv, terms: v, due: dueFor(inv.issued, v) })} />
      </div>
      {inv.terms !== "receipt" && <p className="mt-1 text-xs text-subtle">Due {fmt(inv.due)}</p>}

      <h3 className="mt-5 text-sm font-semibold">Line items</h3>
      <ul className="mt-2 flex flex-col gap-3">
        {inv.lines.map((l) => (
          <li key={l.id} className="rounded-xl border border-line p-3">
            <div className="flex items-end gap-2">
              <label className="flex min-w-0 flex-1 flex-col"><span className="mb-1 text-xs font-medium text-mute">Description</span>
                <input className={box} value={l.description} maxLength={200} placeholder="e.g. Drywall hang and finish, basement" onChange={(e) => setLine(l.id, { description: e.target.value })} /></label>
              {inv.lines.length > 1 && <button type="button" aria-label={`Remove ${l.description || "line"}`} onClick={() => save({ ...inv, lines: inv.lines.filter((x) => x.id !== l.id) })}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-mute active:bg-surface-2"><Close className="h-4 w-4" /></button>}
            </div>
            <div className="mt-2 grid grid-cols-[0.8fr_1.3fr_1fr] items-end gap-2">
              <Num label="Qty" value={l.qty} onChange={(qty) => setLine(l.id, { qty })} />
              <Num label="Rate" prefix="$" value={l.rate} onChange={(rate) => setLine(l.id, { rate })} />
              <div className="pb-3 text-right text-sm font-semibold tnum">{money(lineAmount(l))}</div>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => save({ ...inv, lines: [...inv.lines, { id: rid(), description: "", qty: 1, rate: 0 }] })}
        className="mt-2 inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-hat-ink"><Plus className="h-4 w-4" />Add a line</button>

      <div className="mt-3"><TextField label="Notes for the client (optional)" multiline value={inv.notes} onChange={(v) => save({ ...inv, notes: v.slice(0, 1000) })} /></div>
      {!business.payInfo?.trim() && <p className="mt-2 text-xs text-subtle">Tip: add how clients pay you (Zelle, check, card link) in My Jobs → Business profile. It prints on every invoice.</p>}

      <div className="mt-4 space-y-1 rounded-xl bg-surface-2 p-3 text-sm">
        <div className="flex justify-between"><span className="text-mute">Invoice total</span><span className="tnum font-semibold">{money(t.total)}</span></div>
        {inv.payments.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-2 text-mute">
            <span>Paid {fmt(p.date)} · {p.method}</span>
            <span className="flex items-center gap-1 tnum">-{money(p.amount)}
              <button type="button" aria-label={`Remove payment of ${money(p.amount)}`} onClick={() => confirm("Remove this payment?") && save({ ...inv, payments: inv.payments.filter((x) => x.id !== p.id) })} className="flex h-8 w-8 items-center justify-center rounded-full active:bg-line"><Close className="h-3.5 w-3.5" /></button></span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-line pt-2"><span className="font-semibold">Balance due</span><span className="display tnum text-2xl">{money(Math.max(0, t.balance))}</span></div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Button variant="secondary" size="md" onClick={view} disabled={busy}>View</Button>
        <Button variant="secondary" size="md" onClick={onPdf} disabled={busy}><Download className="h-5 w-5" />PDF</Button>
        <Button size="md" onClick={onShare} disabled={busy}><Share className="h-5 w-5" />Send</Button>
      </div>

      {t.balance > 0 && !inv.void && (paying ? (
        <div className="mt-4 rounded-xl border border-line p-3">
          <h3 className="text-sm font-semibold">Record a payment</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Num label="Amount" prefix="$" value={pay.amount} onChange={(amount) => setPay({ ...pay, amount })} />
            <label className="flex flex-col"><span className="mb-1 text-xs font-medium text-mute">Date</span>
              <input type="date" className={box} value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value || today() })} /></label>
          </div>
          <div className="mt-2"><SelectField label="Paid by" value={pay.method} options={METHODS.map((m) => ({ value: m, label: m }))} onChange={(m) => setPay({ ...pay, method: m })} /></div>
          <div className="mt-3 flex gap-2">
            <Button size="md" className="flex-1" disabled={!(pay.amount > 0)} onClick={() => {
              save({ ...inv, payments: [...inv.payments, { id: rid(), date: pay.date, amount: Math.round(pay.amount * 100) / 100, method: pay.method }] });
              setPaying(false); onToast("Payment recorded");
            }}>Save payment</Button>
            <Button size="md" variant="secondary" onClick={() => setPaying(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button variant="secondary" className="mt-3 w-full" onClick={() => { setPay({ date: today(), amount: Math.max(0, t.balance), method: pay.method }); setPaying(true); }}>Record a payment</Button>
      ))}

      <div className="mt-3 flex justify-end gap-2">
        {inv.sentAt || inv.payments.length
          ? <button type="button" onClick={() => confirm(inv.void ? "Bring this invoice back?" : "Void this invoice? It stays on record but no longer counts.") && save({ ...inv, void: !inv.void })} className="h-10 px-2 text-sm font-semibold text-mute">{inv.void ? "Un-void" : "Void invoice"}</button>
          : <button type="button" onClick={() => confirm(`Delete draft ${inv.number}?`) && remove()} className="flex h-10 items-center gap-1 px-2 text-sm font-semibold text-red-500"><Trash className="h-4 w-4" />Delete draft</button>}
      </div>
    </Card>
  );
}

/** Invoices for a job: what's been billed and paid, and new invoices prefilled from the quote. */
export default function Invoices({ job, business, contract, update, onToast }: {
  job: Job; business: BusinessInfo; contract: number; update: (patch: Partial<Job>) => void; onToast: (m: string) => void;
}) {
  const invoices = job.invoices ?? [];
  const [openId, setOpenId] = useState<string | null>(null);
  const billing = jobBilling(contract, job.changeOrders ?? [], invoices);
  const ctx = { jobName: job.name, contract, depositPct: job.bid.depositPct ?? 0, steps: job.payments ?? [], changeOrders: job.changeOrders ?? [], invoices };
  const rows = scheduleRows(ctx);
  const billed = (desc: string) => invoices.some((i) => !i.void && i.lines.some((l) => l.description.startsWith(desc)));
  const options = [
    ...rows.filter((r) => r.kind !== "final").map((r) => ({ value: `row:${r.index}`, label: `${r.name.replace(/ due on acceptance$/i, "")}: ${money(r.amount)}${billed(r.name.replace(/ due on acceptance$/i, "")) ? " (invoiced)" : ""}` })),
    { value: "final", label: `Final balance: ${money(Math.max(0, billing.toInvoice))}` },
    { value: "custom", label: "Custom invoice" },
  ];
  const nextKind = options.find((o) => !o.label.endsWith("(invoiced)"))?.value ?? "final";
  const [pick, setPick] = useState<string>(nextKind);

  const saveAll = (list: Invoice[]) => {
    const b = jobBilling(contract, job.changeOrders ?? [], list);
    // The job is paid when everything on the contract is invoiced and paid.
    const done = b.total > 0 && b.toInvoice <= 0 && b.owed <= 0 && b.paid > 0;
    update({ invoices: list, ...(done && job.status !== "paid" ? { status: "paid" as JobStatus } : {}) });
  };
  const create = () => {
    const { number, seq } = nextNumber(readJSON<number>("invoice-seq", 1000));
    writeJSON("invoice-seq", seq);
    const inv = pick.startsWith("row:")
      ? draftInvoice(rows[Number(pick.slice(4))]?.kind ?? "progress", ctx, today(), number, Number(pick.slice(4)))
      : draftInvoice(pick as InvoiceKind, ctx, today(), number);
    saveAll([...invoices, inv]);
    setOpenId(inv.id);
  };
  const open = invoices.find((i) => i.id === openId);

  return (
    <>
      <Card>
        <Label right={billing.owed > 0 ? <Pill tone="hat">{money(billing.owed)} owed</Pill> : undefined}>Invoices</Label>
        <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-mute">Contract{billing.changes ? " + changes" : ""}</dt><dd className="tnum text-right font-semibold">{money(billing.total)}</dd>
          <dt className="text-mute">Invoiced</dt><dd className="tnum text-right">{money(billing.invoiced)}</dd>
          <dt className="text-mute">Paid</dt><dd className="tnum text-right">{money(billing.paid)}</dd>
          <dt className="text-mute">Left to invoice</dt><dd className="tnum text-right">{money(Math.max(0, billing.toInvoice))}</dd>
        </dl>
        {invoices.length > 0 && (
          <ul className="-mx-4 mt-3 divide-y divide-line border-y border-line">
            {[...invoices].reverse().map((i) => {
              const s = invoiceStatus(i, today()), t = invoiceTotals(i);
              return (
                <li key={i.id}>
                  <button type="button" onClick={() => setOpenId(openId === i.id ? null : i.id)} aria-expanded={openId === i.id}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left active:bg-surface-2 ${i.void ? "opacity-60" : ""}`}>
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{i.number} · {KIND_LABEL[i.kind]}</span>
                      <span className="block text-xs text-subtle">{fmt(i.issued)}{s !== "paid" && s !== "void" && t.balance > 0 ? ` · ${money(t.balance)} due ${i.terms === "receipt" ? "on receipt" : fmt(i.due)}` : ""}</span></span>
                    <span className="tnum text-sm font-semibold">{money(t.total)}</span>
                    <Pill tone={tone(s)}>{STATUS_LABEL[s]}</Pill>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <SelectField label="New invoice for" value={pick} options={options} onChange={setPick} />
          <Button onClick={create}><Plus className="h-5 w-5" />Create invoice</Button>
        </div>
        {!(contract > 0) && <p className="mt-2 text-xs text-subtle">Price the job first (Price tab) so invoices can fill in the amounts, or make a custom invoice.</p>}
      </Card>
      {open && <Editor key={open.id} job={job} business={business} inv={open} billing={billing} onToast={onToast} close={() => setOpenId(null)}
        save={(i) => saveAll(invoices.map((x) => (x.id === i.id ? i : x)))} remove={() => { saveAll(invoices.filter((x) => x.id !== open.id)); setOpenId(null); }} />}
    </>
  );
}
