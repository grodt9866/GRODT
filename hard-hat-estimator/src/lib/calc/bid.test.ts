import { describe, expect, it } from "vitest";
import { paymentSchedule } from "./bid";
describe("payment schedule", () => {
  it("is deposit + balance by default", () => {
    expect(paymentSchedule(1000, 30)).toEqual([
      { name: "Deposit due on acceptance", pct: 30, amount: 300 },
      { name: "Balance on completion", pct: 70, amount: 700 },
    ]);
  });
  it("adds progress payments and sums to the bid to the cent", () => {
    const rows = paymentSchedule(1000.01, 10, [{ name: "Rough-in", pct: 33.33 }, { name: "Drywall", pct: 33.33 }]);
    expect(rows.map((r) => r.name)).toEqual(["Deposit due on acceptance", "Rough-in", "Drywall", "Final payment on completion"]);
    expect(Math.round(rows.reduce((s, r) => s + r.amount, 0) * 100)).toBe(100001);
  });
  it("caps steps at 100% and drops empty rows", () => {
    const rows = paymentSchedule(500, 50, [{ name: "A", pct: 80 }, { name: "B", pct: 0 }]);
    expect(rows.map((r) => [r.name, r.amount])).toEqual([["Deposit due on acceptance", 250], ["A", 250]]);
  });
  it("is empty with no deposit and no steps", () => {
    expect(paymentSchedule(500, 0)).toEqual([]);
  });
});

import { calcBid } from "./bid";
describe("lines passed through at cost", () => {
  const base = { materialsSubtotal: 0, taxPct: 0, laborHours: 0, laborRate: 0, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 10, markupPct: 20 };
  it("adds the line to the bid without overhead or markup", () => {
    const marked = calcBid({ ...base, subs: 1000 });
    const atCost = calcBid({ ...base, subs: 1000, subsAtCost: 1000 });
    expect(marked.bid).toBe(1320);
    expect(atCost.bid).toBe(1000);
    expect(atCost.profit).toBe(0);
  });
});
