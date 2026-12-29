import { describe, expect, it } from "vitest";
import { pluralUnit } from "./units";

describe("units", () => {
  it("pluralizes words but not abbreviations", () => {
    expect(pluralUnit("sheet", 21)).toBe("sheets");
    expect(pluralUnit("box", 2)).toBe("boxes");
    expect(pluralUnit("box", 1)).toBe("box");
    expect(pluralUnit("cu yd", 1.75)).toBe("cu yd");
    expect(pluralUnit("ft", 40)).toBe("ft");
    expect(pluralUnit("lb", 3)).toBe("lb");
    expect(pluralUnit("bundle", 49)).toBe("bundles");
  });
});
