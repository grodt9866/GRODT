import { describe, expect, it } from "vitest";
import { RESTORABLE } from "./backup";
import { calcDrywall, DRYWALL_DEFAULT_INPUT } from "./calc/drywall";
import { DEFAULT_BID } from "./jobs";

const r = calcDrywall(DRYWALL_DEFAULT_INPUT);
const job = {
  id: "j1", name: "Smith basement", client: "", address: "", scope: "", createdAt: "", updatedAt: "",
  items: [{ id: "i1", calculator: "drywall", title: "Drywall", inputs: {}, lines: r.lines, stats: r.stats, addedAt: "" }],
  bid: { ...DEFAULT_BID, laborMode: "unit", lines: [{ id: "l1", name: "Sub", amount: 100, kind: "sub" }], showBreakdown: true },
  bidsIn: [{ id: "b1", from: "Peak", amount: 2450 }],
};

describe("backup restore checks", () => {
  it("accepts a real job", () => {
    expect(RESTORABLE.jobs([job])).toBe(true);
  });
  it("checks change orders", () => {
    const co = { id: "c1", number: 1, title: "Add closet", description: "", amount: -50, createdAt: "2026-02-01" };
    expect(RESTORABLE.jobs([{ ...job, changeOrders: [co] }])).toBe(true);
    expect(RESTORABLE.jobs([{ ...job, changeOrders: [{ ...co, amount: "50" }] }])).toBe(false);
  });
  it("rejects jobs that would break the job screen", () => {
    expect(RESTORABLE.jobs([{ ...job, items: [{ ...job.items[0], lines: [{ priceKey: "x", name: "x", qty: "lots", unit: "ea" }] }] }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, bid: { ...job.bid, taxPct: "8" } }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, name: "x".repeat(1000) }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, items: [{ ...job.items[0], stats: [{ label: "Area", value: { n: 1 } }] }] }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, bidsIn: [{ id: "b1", amount: 1, notes: { x: 1 } }] }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, bidRequest: { trade: 5 } }])).toBe(false);
  });
  it("checks quick-quote, schedule and exclusion fields", () => {
    const terms = { mode: "quick", startDate: "2027-01-05", duration: 3, durationUnit: "days", exclusions: "Permits", validDays: 14, bid: { ...job.bid, fixedPrice: 1500 } };
    expect(RESTORABLE.jobs([{ ...job, ...terms }])).toBe(true);
    expect(RESTORABLE.jobs([{ ...job, mode: "fast" }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, startDate: "next week" }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, duration: "3" }])).toBe(false);
    expect(RESTORABLE.jobs([{ ...job, exclusions: ["Permits"] }])).toBe(false);
    expect(RESTORABLE.business({ name: "A", exclusions: "Permits" })).toBe(true);
    expect(RESTORABLE["job-mode"]("full")).toBe(true);
  });
  it("caps the logo size", () => {
    expect(RESTORABLE.business({ name: "A", logo: "data:image/png;base64,AAAA" })).toBe(true);
    expect(RESTORABLE.business({ logo: "data:image/png;base64," + "A".repeat(800_000) })).toBe(false);
  });
});
