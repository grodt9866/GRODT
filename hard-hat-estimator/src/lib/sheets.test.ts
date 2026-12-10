import { describe, expect, it } from "vitest";
import { compareSheetNo, currentWithNumber, disciplineFor, groupByDiscipline, guessSheetInfo, history, nextRevision, type Sheet } from "./sheets";

const sheet = (over: Partial<Sheet>): Sheet => ({
  id: "x", number: "A-101", title: "", discipline: "Architectural", revision: "0", fileId: "f", fileName: "set.pdf", page: 0, kind: "pdf",
  width: 2592, height: 1728, measures: [], uploadedAt: "", ...over,
});

describe("sheets", () => {
  it("knows disciplines from sheet numbers", () => {
    expect(disciplineFor("A-101")).toBe("Architectural");
    expect(disciplineFor("S2.1")).toBe("Structural");
    expect(disciplineFor("FP-1")).toBe("Fire protection");
    expect(disciplineFor("E3")).toBe("Electrical");
    expect(disciplineFor("T-001")).toBe("Telecom");
    expect(disciplineFor("Kitchen")).toBe("Other");
  });
  it("counts revisions up", () => {
    expect(nextRevision("0")).toBe("1");
    expect(nextRevision("9")).toBe("10");
    expect(nextRevision("A")).toBe("B");
    expect(nextRevision("Z")).toBe("AA");
    expect(nextRevision("")).toBe("1");
  });
  it("sorts sheet numbers naturally", () => {
    expect(["A-10", "A-2", "A-1"].sort(compareSheetNo)).toEqual(["A-1", "A-2", "A-10"]);
  });
  it("finds the current sheet a new revision replaces, per job", () => {
    const all = [sheet({ id: "1", jobId: "j", supersededBy: "2" }), sheet({ id: "2", jobId: "j" }), sheet({ id: "3", jobId: "k" })];
    expect(currentWithNumber(all, "j", "a101")?.id).toBe("2");
    expect(currentWithNumber(all, undefined, "A-101")).toBeUndefined();
    expect(history(all, all[1]).map((s) => s.id)).toEqual(["1"]);
  });
  it("groups in plan-set order", () => {
    const g = groupByDiscipline([sheet({ id: "1", number: "E-1", discipline: "Electrical" }), sheet({ id: "2", number: "A-2" }), sheet({ id: "3", number: "A-1" })]);
    expect(g.map((x) => x.discipline)).toEqual(["Architectural", "Electrical"]);
    expect(g[0].sheets.map((s) => s.number)).toEqual(["A-1", "A-2"]);
  });
  it("reads the sheet number and title from a title block", () => {
    const W = 2592, H = 1728;
    const items = [
      { str: "GENERAL NOTES", x: 100, y: 1600, size: 14 },
      { str: "A-5", x: 300, y: 1200, size: 10 }, // a detail callout in the drawing
      { str: "FIRST FLOOR PLAN", x: 2300, y: 200, size: 16 },
      { str: "SHEET", x: 2300, y: 120, size: 8 },
      { str: "A-101", x: 2400, y: 80, size: 30 },
    ];
    expect(guessSheetInfo(items, W, H)).toEqual({ number: "A-101", title: "FIRST FLOOR PLAN" });
    expect(guessSheetInfo([{ str: "hello", x: 1, y: 1, size: 1 }], W, H)).toEqual({ number: null, title: null });
  });
});
