/**
 * Invoices for a job: deposit, progress, final balance or custom. Pure functions
 * (no React, no network) so they can be tested; saved on the job in the browser.
 */
import { paymentSchedule } from "./calc/bid";
import type { ChangeOrder } from "./jobs";

export interface InvoiceLine { id: string; description: string; qty: number; rate: number }
export interface InvoicePayment { id: string; date: string; amount: number; method: string }
export type InvoiceKind = "deposit" | "progress" | "final" | "custom";
export type Terms = "receipt" | "net7" | "net15" | "net30";

export interface Invoice {
  id: string;
  number: string;
  kind: InvoiceKind;
  /** YYYY-MM-DD */
  issued: string;
  terms: Terms;
  /** YYYY-MM-DD */
  due: string;
  lines: InvoiceLine[];
  notes: string;
  payments: InvoicePayment[];
  sentAt?: string;
  void?: boolean;
}

export const TERMS: { value: Terms; label: string; days: number }[] = [
  { value: "receipt", label: "Due on receipt", days: 0 },
  { value: "net7", label: "Net 7", days: 7 },
  { value: "net15", label: "Net 15", days: 15 },
  { value: "net30", label: "Net 30", days: 30 },
];

const cents = (x: number) => Math.round((Number.isFinite(x) ? x : 0) * 100) / 100;
const id = () => Math.random().toString(36).slice(2, 10);

export function addDays(day: string, n: number): string {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const dueFor = (issued: string, terms: Terms) => addDays(issued, TERMS.find((t) => t.value === terms)?.days ?? 0);

export const lineAmount = (l: InvoiceLine) => cents(l.qty * l.rate);

export function invoiceTotals(inv: Invoice) {
  const total = cents(inv.lines.reduce((t, l) => t + lineAmount(l), 0));
  const paid = cents(inv.payments.reduce((t, p) => t + (p.amount > 0 ? p.amount : 0), 0));
  return { total, paid, balance: cents(total - paid) };
}

export type InvoiceStatus = "draft" | "sent" | "partial" | "paid" | "overdue" | "void";
export function invoiceStatus(inv: Invoice, today: string): InvoiceStatus {
  if (inv.void) return "void";
  const { total, paid, balance } = invoiceTotals(inv);
  if (total > 0 && balance <= 0) return "paid";
  if (inv.due < today && (inv.sentAt || paid > 0)) return "overdue";
  if (paid > 0) return "partial";
  return inv.sentAt ? "sent" : "draft";
}
export const STATUS_LABEL: Record<InvoiceStatus, string> = { draft: "Draft", sent: "Sent", partial: "Part paid", paid: "Paid", overdue: "Overdue", void: "Void" };

/** Contract so far: the quoted price plus change orders; what's been invoiced (not void) and paid. */
export function jobBilling(contract: number, changeOrders: ChangeOrder[] = [], invoices: Invoice[] = []) {
  const changes = cents(changeOrders.reduce((t, c) => t + (Number.isFinite(c.amount) ? c.amount : 0), 0));
  const live = invoices.filter((i) => !i.void);
  const invoiced = cents(live.reduce((t, i) => t + invoiceTotals(i).total, 0));
  const paid = cents(live.reduce((t, i) => t + invoiceTotals(i).paid, 0));
  const total = cents(contract + changes);
  return { contract: cents(contract), changes, total, invoiced, paid, toInvoice: cents(total - invoiced), owed: cents(invoiced - paid) };
}

/** Next number in the device's sequence: INV-1001, INV-1002… */
export function nextNumber(last: number): { number: string; seq: number } {
  const seq = Math.max(1000, Math.floor(Number(last) || 0)) + 1;
  return { number: `INV-${seq}`, seq };
}

export interface DraftContext {
  jobName: string;
  contract: number;
  depositPct: number;
  steps: { name: string; pct: number }[];
  changeOrders: ChangeOrder[];
  invoices: Invoice[];
}

/** The payment rows from the quote, with whether each has an invoice yet. */
export function scheduleRows(ctx: DraftContext) {
  const rows = paymentSchedule(ctx.contract, ctx.depositPct, ctx.steps);
  return rows.map((r, i) => ({ ...r, index: i, kind: (i === 0 && ctx.depositPct > 0 ? "deposit" : i === rows.length - 1 ? "final" : "progress") as InvoiceKind }));
}

/**
 * A new invoice, prefilled:
 * - deposit / progress: that row of the quote's payment schedule;
 * - final: contract + change orders, less everything invoiced before;
 * - custom: one blank line.
 */
export function draftInvoice(kind: InvoiceKind, ctx: DraftContext, today: string, number: string, row?: number): Invoice {
  const base: Invoice = { id: id(), number, kind, issued: today, terms: "receipt", due: today, lines: [], notes: "", payments: [] };
  const line = (description: string, rate: number, qty = 1): InvoiceLine => ({ id: id(), description: description.slice(0, 200), qty, rate: cents(rate) });
  const rows = scheduleRows(ctx);
  if (kind === "deposit" || kind === "progress") {
    const r = rows[row ?? (kind === "deposit" ? 0 : 1)] ?? rows[0];
    if (r) base.lines = [line(`${r.name.replace(/ due on acceptance$/i, "")} (${+r.pct.toFixed(2)}% of contract): ${ctx.jobName}`, r.amount)];
    if (kind === "deposit") base.notes = "Deposit to schedule the work and order materials.";
  } else if (kind === "final") {
    const b = jobBilling(ctx.contract, ctx.changeOrders, ctx.invoices);
    base.lines = [
      line(`Contract price: ${ctx.jobName}`, ctx.contract),
      ...ctx.changeOrders.filter((c) => c.amount).map((c) => line(`Change order #${c.number}: ${c.title}`, c.amount)),
      ...(b.invoiced ? [line("Less amounts invoiced before", -b.invoiced)] : []),
    ];
    base.notes = "Final invoice for the completed work. Thank you for your business.";
  } else {
    base.lines = [line("", 0)];
  }
  return base;
}
