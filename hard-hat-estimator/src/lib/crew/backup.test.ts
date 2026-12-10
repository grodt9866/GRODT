import { describe, expect, it } from "vitest";
import { RESTORABLE } from "../backup";
import { DEFAULT_CREW_SETTINGS } from "./types";

const worker = { id: "w1", name: "José", kind: "employee", rate: 25, createdAt: "", updatedAt: "" };
const entry = { id: "e1", workerId: "w1", workerName: "José", date: "2026-12-07", start: "07:00", end: "15:30", breakMin: 30, workDone: "", accomplished: "",
  media: [{ id: "m1", kind: "video", type: "video/mp4", name: "v.mp4", size: 100 }], status: "approved", rate: 25, payId: "p1", createdAt: "", updatedAt: "" };
const pay = { id: "p1", workerId: "w1", workerName: "José", periodStart: "2026-12-07", periodEnd: "2026-12-13", entryIds: ["e1"], regHours: 8, otHours: 0, dtHours: 0,
  gross: 200, laborCost: 215.3, method: "check", reference: "1001", paidOn: "2026-12-14", createdAt: "", updatedAt: "" };

describe("crew data in backups", () => {
  it("restores real crew records", () => {
    expect(RESTORABLE["crew-workers"]([worker])).toBe(true);
    expect(RESTORABLE["crew-entries"]([entry])).toBe(true);
    expect(RESTORABLE["crew-payments"]([pay])).toBe(true);
    expect(RESTORABLE["crew-settings"](DEFAULT_CREW_SETTINGS)).toBe(true);
  });
  it("rejects records that would break the screens", () => {
    expect(RESTORABLE["crew-workers"]([{ ...worker, kind: "boss" }])).toBe(false);
    expect(RESTORABLE["crew-entries"]([{ ...entry, date: "Dec 7" }])).toBe(false);
    expect(RESTORABLE["crew-entries"]([{ ...entry, status: "paid" }])).toBe(false);
    expect(RESTORABLE["crew-payments"]([{ ...pay, gross: "200" }])).toBe(false);
    expect(RESTORABLE["crew-settings"]({ ...DEFAULT_CREW_SETTINGS, weekStartsOn: 9 })).toBe(false);
  });
});
