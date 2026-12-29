import { describe, expect, it } from "vitest";
import { EXAMPLE_PRICES } from "./prices";
import { DEFAULT_PROFILE, MATERIALS, applyMaterials, estimate, estimateTrade, schedule, scopeText, type Phase } from "./estimator";

const P = DEFAULT_PROFILE;
const blank = { raw: {}, details: {}, materials: {} };

describe("estimator", () => {
  it("every material swap points at a real price", () => {
    for (const list of Object.values(MATERIALS)) for (const m of list) for (const o of m.options)
      for (const s of Object.values(o.swap ?? {})) expect(EXAMPLE_PRICES[s.priceKey], s.priceKey).toBeGreaterThan(0);
  });

  it("swaps material types without changing quantities", () => {
    const lines = [{ priceKey: "roof_shingle_bundle", name: "Shingles", qty: 42, unit: "bundle" }];
    expect(applyMaterials("roofing", lines, { shingle: "designer" })[0]).toMatchObject({ priceKey: "roof_shingle_bundle_designer", qty: 42 });
    expect(applyMaterials("roofing", lines, {})[0].priceKey).toBe("roof_shingle_bundle");
  });

  it("adds finishing steps and drying time for higher drywall levels", () => {
    const l4 = estimateTrade("drywall", blank, {}, P);
    const l5 = estimateTrade("drywall", { ...blank, details: { level: "5" } }, {}, P);
    expect(l4.phases.map((p) => p.name)).toEqual(["Hang board", "Tape and first coat", "Second coat", "Third coat", "Sand and touch up"]);
    expect(l5.phases.some((p) => p.name.startsWith("Skim"))).toBe(true);
    expect(l5.hours).toBeGreaterThan(l4.hours);
  });

  it("charges more time for harder jobs", () => {
    const easy = estimateTrade("roofing", blank, {}, P).hours;
    const hard = estimateTrade("roofing", { ...blank, details: { stories: "2", cutUp: "cut" } }, { occupied: "occupied" }, P).hours;
    expect(hard / easy).toBeCloseTo(1.15 * 1.25 * 1.15, 1);
    const tear = estimateTrade("roofing", { ...blank, raw: { tearOffLayers: 1 } }, {}, P);
    expect(tear.phases[0].name).toBe("Tear off 1 layer");
  });

  it("prices materials, labor, overhead and profit into one number", () => {
    const e = estimate(["paint", "drywall"], {}, {}, P, EXAMPLE_PRICES, () => true);
    expect(e.trades.map((t) => t.trade)).toEqual(["drywall", "paint"]);
    expect(e.bid.labor).toBeCloseTo(e.hours * P.laborRate, 0);
    expect(e.bid.bid % 10).toBe(0);
    expect(e.bid.bid).toBeGreaterThan(e.bid.jobCost);
    expect(e.samples).toBe(true);
    expect(scopeText(e, {}, {})).toMatch(/^Remodel, Single-family house\.\n• Drywall/);
  });

  it("lays phases on workdays, with drying time in calendar days", () => {
    const phases: Phase[] = [
      { trade: "drywall", name: "Hang", hours: 32 },                         // 2 days for 2 × 8 h
      { trade: "drywall", name: "Tape", hours: 4, waitDays: 1 },            // half a day, then dries
      { trade: "drywall", name: "Second coat", hours: 4 },
    ];
    // Thu 2026-12-17: hang Thu–Fri, tape Mon (weekend skipped), dries, second coat Tue.
    const s = schedule(phases, "2026-12-17", P);
    expect(s.phases.map((p) => [p.start, p.end])).toEqual([["2026-12-17", "2026-12-18"], ["2026-12-21", "2026-12-21"], ["2026-12-22", "2026-12-22"]]);
    expect(s.workDays).toBe(3);
    expect(schedule(phases, "2026-12-17", { ...P, saturdays: true }).phases[1].start).toBe("2026-12-19");
    // A start on Sunday moves to Monday.
    expect(schedule(phases.slice(0, 1), "2026-12-20", P).phases[0].start).toBe("2026-12-21");
  });
});
