import { describe, expect, it } from "vitest";
import { PRICE_ITEMS, cleanMyItem, matchesSearch, myItemName, priceProducts } from "./prices";

describe("price list", () => {
  it("groups sizes of one product into one row", () => {
    const rows = priceProducts();
    const sheet = rows.find((r) => r.name === 'Drywall sheet, 1/2" regular')!;
    expect(sheet.items.map((i) => i.option)).toEqual(["4×8", "4×10", "4×12"]);
    expect(sheet.optionLabel).toBe("Size");
    // Every item is on exactly one row, and keys don't change.
    expect(rows.flatMap((r) => r.items).length).toBe(PRICE_ITEMS.length);
    expect(rows.find((r) => r.name === "Joint compound")!.items).toHaveLength(1);
  });

  it("searches loosely: 4x12 finds 4×12, every word must match", () => {
    expect(matchesSearch("4x12 type x", 'Drywall sheet 4×12, 5/8" Type X')).toBe(true);
    expect(matchesSearch("shingle", "Shingles, 3-tab", "Roofing")).toBe(true);
    expect(matchesSearch("4x12 premium", "Drywall sheet 4×12")).toBe(false);
    expect(matchesSearch("  ", "anything")).toBe(true);
  });

  it("checks your own sizes", () => {
    expect(cleanMyItem({ group: "Drywall", product: "Drywall sheet", size: " 4×14 ", unit: "", price: 31.456 })).toMatchObject({ size: "4×14", unit: "ea", price: 31.46 });
    expect(cleanMyItem({ product: "", price: 3 })).toBeNull();
    expect(cleanMyItem({ product: "X", price: -1 })).toBeNull();
    expect(myItemName({ id: "1", group: "g", product: "Joint compound", size: "3.5 gal box", unit: "box", price: 18 })).toBe("Joint compound, 3.5 gal box");
  });
});
