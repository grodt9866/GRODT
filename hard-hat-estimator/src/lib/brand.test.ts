import { describe, expect, it } from "vitest";
import { parsePrefill, prefillQuery } from "./prefill";
import { SPECS } from "@/calculators/specs";

describe("prefill links", () => {
  it("reads aliases, toggles and choices; ignores junk", () => {
    const p = parsePrefill(SPECS.drywall.fields, new URLSearchParams("l=12&w=12&h=8&ceiling=no&sheet=4x12&evil=1&width=-3"));
    expect(p).toEqual({ length: "12", width: "12", height: "8", ceiling: false, sheet: "4x12" });
  });
  it("matches numeric select options", () => {
    expect(parsePrefill(SPECS.roofing.fields, new URLSearchParams("pitch=8")).pitch).toBe(8);
    expect(parsePrefill(SPECS.framing.fields, new URLSearchParams("oc=24")).spacing).toBe(24);
  });
  it("round-trips a share link", () => {
    const q = prefillQuery({ length: "20", width: 12, ceiling: false }, SPECS.drywall.defaults);
    expect(q).toBe("?length=20&ceiling=no");
    expect(parsePrefill(SPECS.drywall.fields, new URLSearchParams(q))).toEqual({ length: "20", ceiling: false });
  });
});
