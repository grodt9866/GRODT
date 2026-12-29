import { describe, expect, it } from "vitest";
import { calcRoofing, ROOFING_DEFAULT_INPUT as DEFAULT_ROOFING } from "./roofing";

describe("roofing pitch notes", () => {
  it("says when the pitch was changed for the math", () => {
    expect(calcRoofing({ ...DEFAULT_ROOFING, pitch: 0 }).stats.find((s) => s.label === "Pitch used")?.value).toMatch(/no pitch entered/);
    const flat = calcRoofing({ ...DEFAULT_ROOFING, pitch: 1 });
    expect(flat.stats.find((s) => s.label === "Pitch used")?.value).toMatch(/membrane/);
    expect(calcRoofing({ ...DEFAULT_ROOFING, pitch: 5.5 }).stats.find((s) => s.label === "Pitch used")?.value).toMatch(/rounded from 5\.5/);
    expect(calcRoofing(DEFAULT_ROOFING).stats.some((s) => s.label === "Pitch used")).toBe(false);
  });
});

import { calcDrywall, DRYWALL_DEFAULT_INPUT } from "./drywall";
describe("drywall corner bead", () => {
  it("is off by default and adds one stick per corner per 8 ft", () => {
    expect(calcDrywall(DRYWALL_DEFAULT_INPUT).lines.some((l) => l.priceKey === "drywall_corner_bead")).toBe(false);
    expect(calcDrywall({ ...DRYWALL_DEFAULT_INPUT, outsideCorners: 3 }).beadSticks).toBe(3);
    expect(calcDrywall({ ...DRYWALL_DEFAULT_INPUT, height: 9, outsideCorners: 2 }).beadSticks).toBe(4);
  });
});

describe("roofing optional items", () => {
  it("leaves them out by default and counts them when entered", () => {
    expect(calcRoofing(DEFAULT_ROOFING).lines.some((l) => ["roof_pipe_boot", "roof_vent", "roof_step_flashing"].includes(l.priceKey))).toBe(false);
    const r = calcRoofing({ ...DEFAULT_ROOFING, pipeBoots: 3, vents: 2, stepFlashingFt: 10 });
    expect(r.lines.find((l) => l.priceKey === "roof_pipe_boot")?.qty).toBe(3);
    expect(r.lines.find((l) => l.priceKey === "roof_vent")?.qty).toBe(2);
    // 10 ft flat × 1.118 (6/12) = 11.18 ft along the slope → 134.2 in / 5 in = 27 pieces
    expect(r.lines.find((l) => l.priceKey === "roof_step_flashing")?.qty).toBe(27);
  });
});

describe("roofing tear-off and decking", () => {
  it("leaves both lines out by default", () => {
    const r = calcRoofing(DEFAULT_ROOFING);
    expect(r.lines.some((l) => l.priceKey === "roof_tearoff_square" || l.priceKey === "roof_decking_sheet")).toBe(false);
  });
  it("prices tear-off per square per layer, without waste", () => {
    const r = calcRoofing({ ...DEFAULT_ROOFING, tearOffLayers: 2, deckingSheets: 3 });
    // 44 × 30 × 1.118 = 1475.76 sq ft → 14.76 squares × 2 layers → 30
    expect(r.lines.find((l) => l.priceKey === "roof_tearoff_square")?.qty).toBe(30);
    expect(r.lines.find((l) => l.priceKey === "roof_decking_sheet")?.qty).toBe(3);
  });
});

describe("drywall rooms", () => {
  it("sums extra rooms with the shared wall height", () => {
    const one = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, ceiling: false });
    const two = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, ceiling: true, rooms: 2, r2l: 10, r2w: 10 });
    expect(one.wallArea).toBe(2 * (14 + 12) * 8);
    expect(two.wallArea).toBe(2 * (14 + 12) * 8 + 2 * (10 + 10) * 8);
    expect(two.ceilingArea).toBe(14 * 12 + 100);
  });
  it("ignores room 2 sizes when rooms is 1", () => {
    const r = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, rooms: 1, r2l: 10, r2w: 10 });
    expect(r.wallArea).toBe(2 * (14 + 12) * 8);
  });
});

describe("roofing ridge vent and valley metal", () => {
  it("adds them only when asked", () => {
    expect(calcRoofing(DEFAULT_ROOFING).lines.some((l) => l.priceKey === "roof_ridge_vent" || l.priceKey === "roof_valley_metal")).toBe(false);
    const r = calcRoofing({ ...DEFAULT_ROOFING, ridgeVentFt: 40, valleys: 20, valleyMetal: true });
    expect(r.lines.find((l) => l.priceKey === "roof_ridge_vent")?.qty).toBe(10);
    // 20 ft × 1.5 hip factor (6/12) × 1.1 laps = 33 ft → 4 pieces
    expect(r.lines.find((l) => l.priceKey === "roof_valley_metal")?.qty).toBe(4);
  });
});

describe("roof sections", () => {
  it("adds each section at its own pitch", () => {
    const r = calcRoofing({ ...DEFAULT_ROOFING, sections: 3, s2l: 20, s2w: 10, s2p: 0, s3l: 10, s3w: 10, s3p: 4 });
    // 44×30×1.118 + 20×10×1.118 (same as main) + 10×10×1.054
    expect(r.roofArea).toBeCloseTo(1475.76 + 223.6 + 105.4, 5);
  });
  it("ignores section sizes when sections is 1", () => {
    expect(calcRoofing({ ...DEFAULT_ROOFING, sections: 1, s2l: 20, s2w: 10 }).roofArea).toBeCloseTo(1475.76, 5);
  });
});

describe("drywall ceiling sheet size", () => {
  it("splits wall and ceiling sheets when sizes differ", () => {
    const r = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, sheet: "4x12", ceilingSheet: "4x8", wastePct: 0 });
    // walls 416 sq ft / 48 → 9; ceiling 168 / 32 → 6
    expect(r.lines.map((l) => [l.priceKey, l.qty]).slice(0, 2)).toEqual([["drywall_sheet_4x12", 9], ["drywall_sheet_4x8", 6]]);
  });
  it("keeps one line when the ceiling is the same size", () => {
    const r = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, ceilingSheet: "same" });
    expect(r.lines.filter((l) => l.priceKey.startsWith("drywall_sheet")).length).toBe(1);
  });
});

describe("drywall finishing waste", () => {
  it("is off by default and scales mud when on", () => {
    const off = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, wastePct: 10 });
    const on = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, wastePct: 10, finishWaste: true });
    expect(on.mudLb).toBeCloseTo(off.mudLb * 1.1, 6);
    expect(calcDrywall(DRYWALL_DEFAULT_INPUT).mudLb).toBe(off.mudLb);
  });
});

import { calcPaint, PAINT_DEFAULT_INPUT } from "./paint";
describe("rooms with their own wall height", () => {
  it("drywall uses each room's height", () => {
    const r = calcDrywall({ ...DRYWALL_DEFAULT_INPUT, ceiling: false, rooms: 2, r2l: 10, r2w: 10, r2h: 10 });
    expect(r.wallArea).toBe(2 * 26 * 8 + 2 * 20 * 10);
  });
  it("paint sums rooms, then takes doors and windows off once", () => {
    const one = calcPaint({ ...PAINT_DEFAULT_INPUT, doors: 0, windows: 0 });
    const two = calcPaint({ ...PAINT_DEFAULT_INPUT, doors: 0, windows: 0, rooms: 2, r2l: 10, r2w: 10 });
    expect(two.wallArea).toBe(one.wallArea + 2 * 20 * 8);
    expect(two.ceilingArea).toBe(one.ceilingArea + 100);
  });
});

describe("measured squares", () => {
  it("replaces the footprint area when entered", () => {
    expect(calcRoofing({ ...DEFAULT_ROOFING, measuredSquares: 25.5 }).roofArea).toBe(2550);
    expect(calcRoofing({ ...DEFAULT_ROOFING, measuredSquares: 0 }).roofArea).toBeCloseTo(1475.76, 5);
  });
});

describe("extra wall area", () => {
  it("adds to drywall and paint wall area", () => {
    expect(calcDrywall({ ...DRYWALL_DEFAULT_INPUT, extraArea: 40 }).wallArea).toBe(2 * 26 * 8 + 40);
    expect(calcPaint({ ...PAINT_DEFAULT_INPUT, doors: 0, windows: 0, extraArea: 40 }).wallArea).toBe(2 * 26 * 8 + 40);
  });
});
