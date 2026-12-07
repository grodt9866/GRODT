import { describe, expect, it } from "vitest";
import { calcRoofing, ROOFING_DEFAULT_INPUT as DEFAULT_ROOFING } from "./roofing";

describe("roofing pitch notes", () => {
  it("says when the pitch was changed for the math", () => {
    const flat = calcRoofing({ ...DEFAULT_ROOFING, pitch: 0 });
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
