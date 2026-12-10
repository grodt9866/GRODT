/**
 * Paying people, v1: the app works out what's owed and records that it was paid. Money moves in
 * the contractor's own app (Venmo, Cash App, bank, payroll service). Quick-pay links open those
 * apps with the amount filled in; the contractor still confirms the payment there.
 */
import type { Payment, TimeEntry, Worker } from "./types";
import type { PayLine } from "./pay";
import { cents, entryHours, formatDay } from "./pay";

const handle = (s?: string) => (s ?? "").trim().replace(/^[@$]/, "");

/** A link that opens the payment app with this amount, or null if there's no handle for it. */
export function quickPayLink(method: string, w: Pick<Worker, "venmo" | "cashApp">, amount: number, note: string): string | null {
  const amt = cents(amount).toFixed(2);
  if (method === "venmo" && /^[\w-]{2,40}$/.test(handle(w.venmo))) {
    return `https://venmo.com/?txn=pay&recipients=${encodeURIComponent(handle(w.venmo))}&amount=${amt}&note=${encodeURIComponent(note)}`;
  }
  if (method === "cashapp" && /^[A-Za-z][\w]{0,30}$/.test(handle(w.cashApp))) return `https://cash.app/$${handle(w.cashApp)}/${amt}`;
  return null;
}

const cell = (v: string | number) => {
  const s = String(v);
  const safe = typeof v === "string" && /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const row = (xs: (string | number)[]) => xs.map(cell).join(",");

/** Pay period summary for the books or a payroll service: one row per person. */
export function payrollCsv(lines: PayLine[], payments: Payment[], period: { start: string; end: string }, burdenPct: number): string {
  const out = [row([`Pay period ${period.start} to ${period.end}`]), row(["Name", "Type", "Regular hrs", "Overtime hrs (1.5x)", "Double time hrs (2x)", "Gross pay", `Labor cost (employees +${burdenPct}%)`, "Paid", "Still owed", "Paid on", "Method", "Reference"])];
  for (const l of lines) {
    const ps = payments.filter((p) => p.workerId === l.workerId && p.periodStart === period.start);
    out.push(row([l.name, l.kind === "sub" ? "Subcontractor" : "Employee", l.regHours, l.otHours, l.dtHours, l.gross.toFixed(2), l.laborCost.toFixed(2), l.paid.toFixed(2), l.owed.toFixed(2),
      ps.map((p) => p.paidOn).join(" "), ps.map((p) => p.method).join(" "), ps.map((p) => p.reference ?? "").filter(Boolean).join(" ")]));
  }
  const sum = (k: "gross" | "laborCost" | "paid" | "owed") => cents(lines.reduce((t, l) => t + l[k], 0)).toFixed(2);
  out.push(row(["Total", "", cents(lines.reduce((t, l) => t + l.regHours, 0)), cents(lines.reduce((t, l) => t + l.otHours, 0)), cents(lines.reduce((t, l) => t + l.dtHours, 0)), sum("gross"), sum("laborCost"), sum("paid"), sum("owed")]));
  out.push(row(["Gross pay is before tax withholding. Approved time only."]));
  return out.join("\r\n") + "\r\n";
}

/** Every day in the period with its daily log, for records or a client's job diary. */
export function entriesCsv(entries: TimeEntry[], jobName: (e: TimeEntry) => string): string {
  const out = [row(["Date", "Name", "Job", "Start", "End", "Break (min)", "Hours", "Flat amount", "Status", "Worked on", "Got done", "Notes", "Photos/videos"])];
  for (const e of [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.workerName.localeCompare(b.workerName))) {
    out.push(row([formatDay(e.date, { year: "numeric", month: "2-digit", day: "2-digit" }), e.workerName, jobName(e), e.start ?? "", e.end ?? "", e.breakMin ?? "", cents(entryHours(e)), e.amount ? e.amount.toFixed(2) : "",
      e.payId ? "paid" : e.status, e.workDone, e.accomplished, e.notes ?? "", e.media.length]));
  }
  return out.join("\r\n") + "\r\n";
}
