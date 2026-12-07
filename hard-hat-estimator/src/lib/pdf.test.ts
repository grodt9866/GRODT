import { describe, expect, it } from "vitest";
import { makeQuotePdf, type QuoteData } from "./pdf";
import type { Job } from "./jobs";

const job = { id: "j1", name: "Basement", client: "Pat", address: "", items: [], createdAt: "2026-01-01", updatedAt: "2026-01-01" } as unknown as Job;
const base: QuoteData = { job, business: { name: "Biz" } as QuoteData["business"], scope: "Hang drywall.", total: 1000, materials: [], depositPct: 30, deposit: 300, balance: 700 };
const pages = async (q: QuoteData) => ((await (await makeQuotePdf(q)).text()).match(/\/Type \/Page\b/g) ?? []).length;

describe("quote PDF", () => {
  it("fits a short quote on one page", async () => {
    expect(await pages(base)).toBe(1);
  });
  it("keeps every scope line and material, adding pages instead of cutting", async () => {
    const scope = Array.from({ length: 60 }, (_, i) => `Line ${i + 1} of the scope`).join("\n");
    const materials = Array.from({ length: 30 }, (_, i) => ({ name: `Item ${i + 1}`, qty: 1, unit: "ea" }));
    const text = await (await makeQuotePdf({ ...base, scope, materials })).text();
    expect(text).toContain("Line 60 of the scope");
    expect(text).toContain("Item 30");
    expect(await pages({ ...base, scope, materials })).toBeGreaterThan(1);
  });
});
