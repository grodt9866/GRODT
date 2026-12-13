import { describe, expect, it } from "vitest";
import { draftInvoice, dueFor, invoiceStatus, invoiceTotals, jobBilling, nextNumber, scheduleRows, type DraftContext, type Invoice } from "./invoice";

const ctx = (over: Partial<DraftContext> = {}): DraftContext => ({ jobName: "Smith basement", contract: 10000, depositPct: 30, steps: [{ name: "Drywall hung", pct: 40 }], changeOrders: [], invoices: [], ...over });

describe("invoices", () => {
  it("prefills deposit, progress and final from the quote", () => {
    expect(scheduleRows(ctx()).map((r) => [r.kind, r.amount])).toEqual([["deposit", 3000], ["progress", 4000], ["final", 3000]]);
    const dep = draftInvoice("deposit", ctx(), "2026-12-13", "INV-1001");
    expect(invoiceTotals(dep).total).toBe(3000);
    expect(dep.lines[0].description).toBe("Deposit (30% of contract): Smith basement");
    const prog = draftInvoice("progress", ctx(), "2026-12-13", "INV-1002", 1);
    expect(prog.lines[0].description).toMatch(/^Drywall hung \(40%/);
    const co = { id: "c", number: 1, title: "Add closet", description: "", amount: 850, createdAt: "" };
    const fin = draftInvoice("final", ctx({ changeOrders: [co], invoices: [dep, prog] }), "2026-12-13", "INV-1003");
    expect(fin.lines.map((l) => l.rate)).toEqual([10000, 850, -7000]);
    expect(invoiceTotals(fin).total).toBe(3850);
  });

  it("tracks payments, status and what's left to bill", () => {
    const inv: Invoice = { ...draftInvoice("deposit", ctx(), "2026-12-01", "INV-1001"), terms: "net7", due: dueFor("2026-12-01", "net7") };
    expect(inv.due).toBe("2026-12-08");
    expect(invoiceStatus(inv, "2026-12-13")).toBe("draft");
    inv.sentAt = "2026-12-01T10:00:00Z";
    expect(invoiceStatus(inv, "2026-12-05")).toBe("sent");
    expect(invoiceStatus(inv, "2026-12-13")).toBe("overdue");
    inv.payments.push({ id: "p", date: "2026-12-10", amount: 1000, method: "Check" });
    expect(invoiceTotals(inv)).toEqual({ total: 3000, paid: 1000, balance: 2000 });
    inv.payments.push({ id: "q", date: "2026-12-11", amount: 2000, method: "Zelle" });
    expect(invoiceStatus(inv, "2026-12-13")).toBe("paid");
    const b = jobBilling(10000, [], [inv, { ...inv, id: "v", void: true }]);
    expect(b).toMatchObject({ total: 10000, invoiced: 3000, paid: 3000, toInvoice: 7000, owed: 0 });
  });

  it("numbers invoices in order", () => {
    expect(nextNumber(0)).toEqual({ number: "INV-1001", seq: 1001 });
    expect(nextNumber(1001).number).toBe("INV-1002");
  });
});
