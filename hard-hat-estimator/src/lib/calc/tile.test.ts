import { describe, expect, it } from "vitest";
import { calcDrywall, calcTile, groutLbPerSqft, isUnsanded, TILE_DEFAULT_INPUT, type TileInput } from "./index";

const T = (over: Partial<TileInput> = {}) => calcTile({ ...TILE_DEFAULT_INPUT, ...over });

describe("tile", () => {
  it("10×8 floor, 12×24 tile, straight → 80 sq ft, 15% waste, 92 sq ft, 46 tiles, 2 bags thinset, 1 bag sanded grout", () => {
    const r = T();
    expect(r.area).toBe(80);
    expect(r.wastePct).toBe(15);
    expect(r.orderSqft).toBe(92);
    expect(r.tiles).toBe(46);
    expect(r.thinsetBags).toBe(2); // 80 / 60 sq ft per bag (1/4×3/8 notch)
    expect(r.groutLb).toBeCloseTo(4.13, 2);
    expect(r.groutBags).toBe(1);
    expect(r.lines.map((l) => l.priceKey)).toEqual(["tile_sqft", "tile_thinset_bag", "tile_grout_sanded"]);
  });
  it("rounds up to whole boxes when the box size is given", () => {
    const r = T({ boxSqft: 15.5 }); // 92 / 15.5 = 5.94 → 6 boxes
    expect(r.boxes).toBe(6);
    expect(r.orderSqft).toBe(93);
    expect(r.lines[0].note).toContain("6 boxes of 15.5 sq ft");
  });
  it("uses the layout's waste, and an override when set", () => {
    expect(T({ layout: "diagonal" }).wastePct).toBe(20);
    expect(T({ layout: "herringbone" }).orderSqft).toBe(96);
    expect(T({ layout: "diagonal", wastePct: 12 }).wastePct).toBe(12);
  });
  it("adds areas and extra, subtracts left-out area, never negative", () => {
    expect(T({ areas: 2, a2l: 5, a2w: 4, extraArea: 6, subtract: 10 }).area).toBe(96);
    expect(T({ subtract: 999 }).area).toBe(0);
    expect(T({ areas: 1, a2l: 5, a2w: 4 }).area).toBe(80); // area 2 ignored when only 1 area
  });
  it("thinset follows the trowel (VersaBond low end)", () => {
    expect(T({ trowel: "q14" }).thinsetBags).toBe(1); // 80 / 90
    expect(T({ trowel: "q12" }).thinsetBags).toBe(2); // 80 / 42 = 1.9
    expect(T({ length: 20, width: 20, trowel: "q12" }).thinsetBags).toBe(10); // 400 / 42 = 9.5
  });
  it("joints under 1/8 in get unsanded grout in 10 lb bags", () => {
    expect(isUnsanded(0.0625)).toBe(true);
    expect(isUnsanded(0.125)).toBe(false);
    const r = T({ joint: 0.0625 });
    expect(r.lines.find((l) => l.priceKey.startsWith("tile_grout"))?.priceKey).toBe("tile_grout_unsanded");
  });
  it("grout matches Custom Building Products' Polyblend Plus chart (sq ft per 10 lb): within 8%, and never says a bag covers more than the chart", () => {
    // [tile L, tile W, thickness, sq ft per 10 lb at 1/16", at 1/8"] from the grout card.
    const chart: [number, number, number, number, number][] = [
      [1, 1, 0.25, 40, 23], [4.25, 4.25, 0.25, 156, 80], [12, 12, 0.375, 289, 146],
      [18, 18, 0.375, 432, 217], [6, 24, 0.375, 232, 117], [12, 24, 0.375, 384, 194],
    ];
    for (const [L, W, t, a, b] of chart) {
      for (const [j, sqft] of [[1 / 16, a], [1 / 8, b]]) {
        const ours = 10 / groutLbPerSqft(L, W, j, t, 0.062);
        expect(Math.abs(ours - sqft) / sqft).toBeLessThan(0.08);
        expect(ours).toBeLessThanOrEqual(sqft * 1.01);
      }
    }
  });
  it("backer board uses the same waste as the tile", () => {
    const r = T({ backer: true }); // 92 / 15 = 6.13
    expect(r.lines.find((l) => l.priceKey === "tile_backer_sheet")?.qty).toBe(7);
  });
  it("plank flooring: 10% waste, no thinset or grout, optional underlayment without waste", () => {
    const r = T({ material: "plank", underlayment: true, boxSqft: 23.4 });
    expect(r.wastePct).toBe(10);
    expect(r.boxes).toBe(4); // 88 / 23.4 = 3.76
    expect(r.orderSqft).toBe(93.6);
    expect(r.lines.map((l) => [l.priceKey, l.qty])).toEqual([["floor_plank_sqft", 93.6], ["floor_underlayment_roll", 1]]);
  });
  it("blank inputs don't break the math", () => {
    const r = calcTile({ ...TILE_DEFAULT_INPUT, length: NaN, tileL: 0, joint: 0 });
    expect(r.area).toBe(0);
    expect(r.tiles).toBe(0);
    expect(r.groutLb).toBe(0);
  });
});

describe("drywall finish levels", () => {
  const room = { length: 14, width: 12, height: 8, ceiling: true, sheet: "4x8", openings: 0, wastePct: 10, outsideCorners: 2 } as const;
  it("Level 4 is the default and keeps USG's figures", () => {
    const a = calcDrywall(room), b = calcDrywall({ ...room, finishLevel: 4 });
    expect(a.finishLevel).toBe(4);
    expect(b.buckets).toBe(a.buckets);
    expect(a.buckets).toBe(2);
    expect(a.skimPails).toBe(0);
  });
  it("Level 0: board and screws only, no tape, mud or bead", () => {
    const r = calcDrywall({ ...room, finishLevel: 0 });
    expect(r.tapeRolls).toBe(0);
    expect(r.buckets).toBe(0);
    expect(r.beadSticks).toBe(0);
    expect(r.lines.map((l) => l.priceKey)).toEqual(["drywall_sheet_4x8", "drywall_screws_lb"]);
  });
  it("Levels 1–3 keep USG's full amount and say it's an upper limit", () => {
    const r = calcDrywall({ ...room, finishLevel: 2 });
    expect(r.buckets).toBe(2);
    expect(r.lines.find((l) => l.priceKey === "drywall_mud_bucket")?.note).toContain("Level 2 uses fewer coats");
  });
  it("Level 5 adds a skim coat at 100 sq ft per gallon, in 5 gal pails", () => {
    const r = calcDrywall({ ...room, finishLevel: 5 });
    expect(r.skimGal).toBeCloseTo(5.84, 2); // 584 sq ft / 100
    expect(r.skimPails).toBe(2);
    expect(r.lines.some((l) => l.priceKey === "drywall_skim_pail" && l.qty === 2)).toBe(true);
  });
  it("reads a level saved as text, and falls back to 4 on junk", () => {
    expect(calcDrywall({ ...room, finishLevel: "5" as never }).finishLevel).toBe(5);
    expect(calcDrywall({ ...room, finishLevel: "x" as never }).finishLevel).toBe(4);
    expect(calcDrywall({ ...room, finishLevel: 9 as never }).finishLevel).toBe(4);
  });
});
