import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { backlinks, blank, describeChanges, nextNumber, nextRevName, staleRevision, validate } from "./logic";
import { can } from "./permissions";
import { pm, ValidationError } from "./store";
import type { RecordOf } from "./types";

const P = "job-1";
const rfi = (over: Partial<RecordOf<"rfi">> = {}) => ({ ...blank("rfi"), projectId: P, type: "rfi" as const, subject: "Beam size at grid C", question: "S-201 shows W12, S-301 shows W14?", ...over });

describe("project database", () => {
  it("numbers records per project, keeps history and logs activity", async () => {
    const a = await pm.save<"rfi">(rfi(), "Dana");
    const b = await pm.save<"rfi">(rfi({ subject: "Second" }), "Dana");
    expect([a.number, b.number]).toEqual([1, 2]);
    expect(a.version).toBe(1);

    const a2 = await pm.save<"rfi">({ ...a, status: "answered" }, "Sam");
    expect(a2.version).toBe(2);
    expect(a2.createdBy).toBe("Dana");
    expect(a2.number).toBe(1);
    const hist = await pm.history(a.id);
    expect(hist.map((h) => h.version)).toEqual([1]);

    const log = await pm.activity(P);
    expect(log[0].by).toBe("Sam");
    expect(log[0].changes).toContain("Status: open → answered");
    expect(log.filter((l) => l.action === "created")).toHaveLength(2);
  });

  it("refuses an out-of-date save and an invalid record", async () => {
    const a = await pm.save<"rfi">(rfi({ subject: "Stale check" }), "Dana");
    await pm.save<"rfi">({ ...a, status: "closed" }, "Sam");
    await expect(pm.save<"rfi">({ ...a, subject: "Edited from an old screen" }, "Dana")).rejects.toBeInstanceOf(ValidationError);
    await expect(pm.save<"rfi">(rfi({ subject: "" }), "Dana")).rejects.toThrow("Subject is required.");
  });

  it("keeps companies shared across projects and files per project", async () => {
    await pm.save({ ...blank("company"), projectId: P, type: "company", name: "Acme Drywall" }, "Dana");
    expect((await pm.list("other-job", "company")).map((c) => c.name)).toContain("Acme Drywall");
    const f = await pm.putFile(P, new Blob(["%PDF-1.4"], { type: "application/pdf" }), "A-101.pdf");
    expect((await pm.getFile(f.id))?.name).toBe("A-101.pdf");
  });

  it("exports a project with its files and imports it under another id", async () => {
    const f = await pm.putFile(P, new Blob(["sheet"], { type: "application/pdf" }), "S-201.pdf");
    await pm.save({ ...blank("drawing"), projectId: P, type: "drawing", sheet: "S-201", title: "Framing plan", revisions: [{ id: "r0", rev: "0", issuedAt: "2026-12-01", note: "", by: "Dana", fileId: f.id, name: f.name, mime: f.mime, size: f.size }] }, "Dana");
    const data = JSON.parse(await (await pm.exportProject(P, { id: P })).text());
    expect(data.files.length).toBeGreaterThan(0);
    await pm.importProject(data, "job-2", "Dana");
    const drawings = await pm.list("job-2", "drawing");
    expect(drawings.map((d) => d.sheet)).toContain("S-201");
    const file = await pm.getFile(drawings[0].revisions[0].fileId);
    expect(await file?.blob.text()).toBe("sheet");
  });

  it("deletes everything for a project", async () => {
    await pm.save({ ...blank("task"), projectId: "gone", type: "task", title: "Order windows" }, "Dana");
    await pm.removeProject("gone");
    expect(await pm.all("gone")).toEqual(expect.not.arrayContaining([expect.objectContaining({ projectId: "gone" })]));
    expect(await pm.activity("gone")).toEqual([]);
  });
});

describe("project rules", () => {
  it("numbers, revisions and stale drawing references", () => {
    expect(nextNumber([{ number: 3 }, {}, { number: 7 }])).toBe(8);
    expect([nextRevName(), nextRevName("A"), nextRevName("Rev 3"), nextRevName("0")]).toEqual(["0", "B", "Rev 4", "1"]);
    const d = { ...blank("drawing"), sheet: "A-101", revisions: [{ rev: "A" }, { rev: "B" }] } as unknown as RecordOf<"drawing">;
    expect(staleRevision({ drawingRev: "A" }, d)).toBe("B");
    expect(staleRevision({ drawingRev: "B" }, d)).toBeNull();
  });

  it("validates dates, duplicate sheets and duplicate daily logs", () => {
    const log = { ...blank("dailylog", "2026-12-10"), id: "x", type: "dailylog" } as RecordOf<"dailylog">;
    expect(validate(log, [{ ...log, id: "y" }])[0]).toMatch(/already a daily log/);
    const dr = { ...blank("drawing"), id: "a", type: "drawing", sheet: "A-101", title: "Plan" } as RecordOf<"drawing">;
    expect(validate(dr, [{ ...dr, id: "b", sheet: "a-101" }])[0]).toMatch(/already in the drawing set/);
    expect(validate({ ...rfi(), id: "r", due: "12/10" } as RecordOf<"rfi">)).toContain("Due date must be a date.");
  });

  it("describes changes and finds what links to a record", () => {
    expect(describeChanges({ status: "open", responses: [] }, { status: "answered", responses: [1] })).toEqual(["Status: open → answered", "Responses: 1 added"]);
    const r = { ...rfi(), id: "r1", drawingId: "d1", drawingRev: "A" } as RecordOf<"rfi">;
    const p = { ...blank("punch"), id: "p1", type: "punch", title: "Patch", drawingId: "d1" } as RecordOf<"punch">;
    expect(backlinks("d1", [r, p]).map((x) => x.id)).toEqual(["r1", "p1"]);
  });

  it("gives each role the right access", () => {
    expect(can("pm", "manageTeam")).toBe(true);
    expect(can("super", "viewMoney")).toBe(false);
    expect(can("sub", "create", "rfi")).toBe(true);
    expect(can("sub", "edit", "rfi")).toBe(false);
    expect(can("sub", "edit", "rfi", true)).toBe(true);
    expect(can("sub", "revise", "drawing")).toBe(false);
    expect(can("field", "create", "dailylog")).toBe(true);
    expect(can("field", "view", "document")).toBe(false);
    expect(can("field", "edit", "punch", true)).toBe(true);
    expect(can("super", "answer", "submittal")).toBe(false);
  });
});
