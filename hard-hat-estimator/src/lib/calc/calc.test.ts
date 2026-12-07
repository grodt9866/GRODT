import { describe, expect, it } from "vitest";
import {
  calcBid, calcConcrete, depositSplit, calcDrywall, calcFraming, calcPaint, calcRoofing, ceilToStep, ceilUp,
  markupToMargin, priceLines, roundTo,
} from "./index";

describe("drywall", () => {
  it("14×12×8, ceiling, 4x8, 10% → 584 sq ft, 21 sheets, 1 roll, 2 buckets, 2 lb screws", () => {
    const r = calcDrywall({ length: 14, width: 12, height: 8, ceiling: true, sheet: "4x8", openings: 0, wastePct: 10 });
    expect(r.area).toBe(584);
    expect(r.sheets).toBe(21);
    expect(r.tapeRolls).toBe(1);
    expect(r.buckets).toBe(2);
    expect(r.screwsLb).toBe(2);
  });
  it("subtracts openings and never goes negative", () => {
    expect(calcDrywall({ length: 14, width: 12, height: 8, ceiling: false, sheet: "4x12", openings: 16, wastePct: 0 }).area).toBe(400);
    expect(calcDrywall({ length: 1, width: 1, height: 1, ceiling: false, sheet: "4x8", openings: 999, wastePct: 10 }).area).toBe(0);
  });
  it("uses sheet size", () => {
    const base = { length: 14, width: 12, height: 8, ceiling: true, openings: 0, wastePct: 10 } as const;
    expect(calcDrywall({ ...base, sheet: "4x10" }).sheets).toBe(17); // 642.4/40 = 16.06
    expect(calcDrywall({ ...base, sheet: "4x12" }).sheets).toBe(14); // 642.4/48 = 13.38
  });
});

describe("paint", () => {
  it("14×12×8, 1 door, 2 windows, ceiling, 2 coats → 365 sq ft walls, 3 gal walls, 1 gal ceiling", () => {
    const r = calcPaint({ length: 14, width: 12, height: 8, doors: 1, windows: 2, ceiling: true, coats: 2, prime: false });
    expect(r.wallArea).toBe(365);
    expect(r.wallGallons).toBe(3);
    expect(r.ceilingGallons).toBe(1);
    expect(r.primerGallons).toBe(0);
  });
  it("primer = ceil((walls + ceiling) / 300)", () => {
    const r = calcPaint({ length: 14, width: 12, height: 8, doors: 1, windows: 2, ceiling: true, coats: 2, prime: true });
    expect(r.primerGallons).toBe(2); // 533 / 300
  });
});

describe("concrete", () => {
  it("10×10×4 slab + 4 holes 10\"×36\", 10% → 43.87 ft³, 1.62 yd³, 74 bags of 80 lb", () => {
    const r = calcConcrete({ length: 10, width: 10, thicknessIn: 4, holes: 4, holeDiaIn: 10, holeDepthIn: 36, wastePct: 10, buyAs: "bags", bagSize: "80" });
    expect(roundTo(r.totalFt3, 2)).toBe(43.87);
    expect(roundTo(r.yd3, 2)).toBe(1.62);
    expect(r.bags).toBe(74);
    expect(r.readyMixYd3).toBe(1.75);
    expect(r.lines[0]).toMatchObject({ qty: 74, unit: "bag" });
  });
  it("60 lb bags and ready-mix", () => {
    const base = { length: 10, width: 10, thicknessIn: 4, holes: 4, holeDiaIn: 10, holeDepthIn: 36, wastePct: 10 } as const;
    expect(calcConcrete({ ...base, buyAs: "bags", bagSize: "60" }).bags).toBe(98); // 43.866/0.45 = 97.48
    expect(calcConcrete({ ...base, buyAs: "readymix", bagSize: "80" }).lines[0]).toMatchObject({ qty: 1.75, unit: "cu yd" });
  });
});

describe("framing", () => {
  it("48 ft, 4 walls, 16\", 2 corners, 1 T, 2 openings → 60 studs, 10 plate boards", () => {
    const r = calcFraming({ wallLength: 48, walls: 4, spacing: 16, corners: 2, tees: 1, openings: 2, platesPerWall: 3, plateStockFt: 16, wastePct: 10 });
    expect(r.baseStuds).toBe(40);
    expect(r.extraStuds).toBe(14);
    expect(r.studs).toBe(60);
    expect(r.plateBoards).toBe(10);
  });
});

describe("roofing", () => {
  it("44×30, 6/12, eaves 88, rakes 60, ridge 44 → 14.8 squares, 49 bundles, 2 starter, 3 ridge cap, 2 rolls, 18 drip edge", () => {
    const r = calcRoofing({ length: 44, width: 30, pitch: 6, eaves: 88, rakes: 60, ridges: 44, hips: 0, wastePct: 10 });
    expect(roundTo(r.squares, 1)).toBe(14.8);
    expect(r.bundles).toBe(49);
    expect(r.starterBundles).toBe(2);
    expect(r.ridgeBundles).toBe(3);
    expect(r.underlaymentRolls).toBe(2);
    expect(r.dripEdgePieces).toBe(18);
  });
  it("uses hip factor on hips", () => {
    const r = calcRoofing({ length: 40, width: 30, pitch: 12, eaves: 0, rakes: 0, ridges: 10, hips: 10, wastePct: 0 });
    expect(r.ridgeLength).toBeCloseTo(10 + 10 * 1.732, 6);
  });
  it("adds optional ice & water and nails only when asked", () => {
    const base = { length: 44, width: 30, pitch: 6, eaves: 88, rakes: 60, ridges: 44, hips: 0, wastePct: 10, valleys: 20 };
    expect(calcRoofing(base).lines.map((l) => l.priceKey)).not.toContain("roof_ice_water_roll");
    const r = calcRoofing({ ...base, iceWater: true, nails: true });
    expect(r.iceWaterRolls).toBe(2); // (88 + 20 × 1.5) × 3 ft = 354 sq ft → 2 rolls
    expect(r.nailsLb).toBe(41); // 16.23 squares × 2.5 lb
    expect(r.bundles).toBe(calcRoofing(base).bundles); // owner rules unchanged
  });
  it("supports low slope with double underlayment", () => {
    const r = calcRoofing({ length: 50, width: 40, pitch: 2, eaves: 0, rakes: 0, ridges: 0, hips: 0, wastePct: 0 });
    expect(r.pitchFactor).toBe(1.014);
    expect(r.underlaymentRolls).toBe(5); // 20.28 sq × 2 layers / 10
    expect(r.lines.find((l) => l.priceKey === "roof_underlayment_roll")?.note).toMatch(/two layers/);
    expect(calcRoofing({ length: 50, width: 40, pitch: 1, eaves: 0, rakes: 0, ridges: 0, hips: 0, wastePct: 0 }).pitchFactor).toBe(1.014);
  });
});

describe("bid", () => {
  it("rounds the bid up and keeps the rows adding up", () => {
    const base = { materialsSubtotal: 1000, taxPct: 8, laborHours: 10, laborRate: 50, equipment: 100, dumpster: 50, permits: 25, misc: 25, overheadPct: 10, markupPct: 20 };
    const r = calcBid({ ...base, roundTo: 10 });
    expect(r.bid).toBe(2350); // 2349.60 → 2350
    expect(r.jobCost + r.overhead + r.profit).toBeCloseTo(r.bid, 6);
    expect(calcBid({ ...base, roundTo: 100 }).bid).toBe(2400);
    expect(calcBid({ ...base, roundTo: 0 }).bid).toBe(2349.6);
    expect(calcBid({ ...base, materialsSubtotal: 0, laborHours: 0, equipment: 0, dumpster: 0, permits: 0, misc: 0, roundTo: 10 }).bid).toBe(0);
  });
  it("follows job cost → overhead → profit → bid", () => {
    const r = calcBid({ materialsSubtotal: 1000, taxPct: 8, laborHours: 10, laborRate: 50, equipment: 100, dumpster: 50, permits: 25, misc: 25, overheadPct: 10, markupPct: 20 });
    expect(r.materialsWithTax).toBeCloseTo(1080, 6);
    expect(r.labor).toBe(500);
    expect(r.other).toBe(200);
    expect(r.jobCost).toBeCloseTo(1780, 6);
    expect(r.overhead).toBeCloseTo(178, 6);
    expect(r.profit).toBeCloseTo(391.6, 6);
    expect(r.bid).toBeCloseTo(2349.6, 6);
    expect(r.margin).toBeCloseTo(0.16667, 4);
  });
  it("splits deposit and balance", () => {
    expect(depositSplit(2349.6, 30)).toEqual({ deposit: 704.88, balance: 1644.72 });
    expect(depositSplit(1000, 150)).toEqual({ deposit: 1000, balance: 0 });
    expect(depositSplit(1000, 0)).toEqual({ deposit: 0, balance: 1000 });
  });
  it("20% markup ≈ 16.7% margin", () => {
    expect(roundTo(markupToMargin(20) * 100, 1)).toBe(16.7);
  });
});

describe("helpers", () => {
  it("rounds up to whole units and ignores float noise", () => {
    expect(ceilUp(20.000000000004)).toBe(20);
    expect(ceilUp(20.01)).toBe(21);
    expect(ceilUp(-3)).toBe(0);
    expect(ceilToStep(1.6247, 0.25)).toBe(1.75);
    expect(ceilToStep(1.5, 0.25)).toBe(1.5);
  });
  it("prices lines", () => {
    const { total, lines } = priceLines([{ priceKey: "a", name: "A", qty: 3, unit: "x" }, { priceKey: "b", name: "B", qty: 2, unit: "y" }], { a: 1.5 });
    expect(lines[1].cost).toBe(0);
    expect(total).toBe(4.5);
  });
});

describe("bid extras", () => {
  const base = { materialsSubtotal: 1000, taxPct: 8, laborHours: 10, laborRate: 50, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 10, markupPct: 20 };
  it("prices labor per unit and adds subcontractor lines to job cost", () => {
    const r = calcBid({ ...base, laborMode: "unit", laborQty: 584, laborUnitRate: 1.25, subs: 2450 });
    expect(r.labor).toBe(730);
    expect(r.subs).toBe(2450);
    expect(r.jobCost).toBe(1080 + 730 + 2450);
  });
  it("rows always add up to the bid to the cent", () => {
    const r = calcBid({ ...base, materialsSubtotal: 333.33, taxPct: 7.25, markupPct: 17 });
    expect(Math.round((r.jobCost + r.overhead + r.profit) * 100) / 100).toBe(r.bid);
  });
});


describe("client split", () => {
  it("adds up to the bid and never shows markup", async () => {
    const { clientSplit } = await import("../quote");
    const r = calcBid({ materialsSubtotal: 404, taxPct: 8, laborHours: 20, laborRate: 65, equipment: 0, dumpster: 0, permits: 0, misc: 0, overheadPct: 10, markupPct: 20 });
    const s = clientSplit(r);
    expect(Math.round((s.materials + s.rest) * 100) / 100).toBe(r.bid);
    expect(s.materials).toBeGreaterThan(r.materialsWithTax);
  });
});
