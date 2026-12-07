import { describe, expect, it } from "vitest";
import { makeBidRequestPdf, makeChangeOrderPdf, makeQuotePdf, type QuoteData } from "./pdf";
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

describe("bid request PDF", () => {
  const pkg = { job, title: "Basement", business: base.business, trade: "Drywall", area: "Denver", due: "", scope: "Hang.", notes: "", materials: [] };
  it("fits a short request on one page and keeps long text", async () => {
    const short = await (await makeBidRequestPdf(pkg)).text();
    expect((short.match(/\/Type \/Page\b/g) ?? []).length).toBe(1);
    const notes = Array.from({ length: 30 }, (_, i) => `Note ${i + 1}`).join("\n");
    const long = await (await makeBidRequestPdf({ ...pkg, notes, materials: Array.from({ length: 25 }, (_, i) => ({ name: `Item ${i + 1}`, qty: 1, unit: "ea" })) })).text();
    expect(long).toContain("Note 30");
    expect(long).toContain("Item 25");
  });
});

describe("change order PDF", () => {
  it("shows the change and the new contract total on one page", async () => {
    const co = { id: "c1", number: 2, title: "Add closet", description: "Frame and hang a 4 ft closet.", amount: 450, createdAt: "2026-02-01" };
    const text = await (await makeChangeOrderPdf({ job, business: base.business, co, original: 1000, prior: -100 })).text();
    expect(text).toContain("Change Order #2");
    expect(text).toContain("Add closet");
    expect(text).toContain("$1,350.00");
    expect((text.match(/\/Type \/Page\b/g) ?? []).length).toBe(1);
  });
});
