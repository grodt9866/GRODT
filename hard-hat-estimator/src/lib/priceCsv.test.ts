import { describe, expect, it } from "vitest";
import { csvToPrices, pricesToCsv } from "./priceCsv";
import { EXAMPLE_PRICES, PRICE_ITEMS } from "./prices";

describe("price list CSV", () => {
  it("round-trips your prices and skips blanks", () => {
    const k = PRICE_ITEMS[0].key;
    const csv = pricesToCsv({ [k]: 12.5 }, EXAMPLE_PRICES);
    const back = csvToPrices(csv);
    expect(back.prices).toEqual({ [k]: 12.5 });
    expect(back.matched).toBe(1);
  });
  it("matches a supplier list by item name", () => {
    const p = PRICE_ITEMS[1];
    const back = csvToPrices(`Item,Price\n"${p.name}",$9.99\nUnknown thing,4`);
    expect(back.prices).toEqual({ [p.key]: 9.99 });
    expect(back.skipped).toBe(1);
  });
});
