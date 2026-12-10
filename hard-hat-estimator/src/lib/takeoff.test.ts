import { describe, expect, it } from "vitest";
import {
  calcQuery, calibratedScale, equivalentRect, formatFtIn, measureTotals, parseFtIn, polygonArea, polygonPerimeter, polylineLength,
  presetScale, snapAngle, takeoffCsv, toMeasured, type Measure,
} from "./takeoff";
import { parsePrefill } from "./prefill";
import { SPECS } from "@/calculators/specs";

const sq = (s: number): [number, number][] => [[0, 0], [s, 0], [s, s], [0, s]];

describe("geometry", () => {
  it("measures lines, areas and perimeters", () => {
    expect(polylineLength([[0, 0], [3, 4], [3, 10]])).toBe(11);
    expect(polygonArea(sq(10))).toBe(100);
    expect(polygonArea([...sq(10)].reverse())).toBe(100);
    expect(polygonPerimeter(sq(10))).toBe(40);
    // L-shape: 20x10 plus 10x10
    expect(polygonArea([[0, 0], [20, 0], [20, 10], [10, 10], [10, 20], [0, 20]])).toBe(300);
    expect(polygonArea([[0, 0], [1, 1]])).toBe(0);
  });
  it("snaps to the nearest 45 degrees", () => {
    const p = snapAngle([0, 0], [10, 1]);
    expect(p[0]).toBeCloseTo(10); expect(p[1]).toBeCloseTo(0);
    const q = snapAngle([0, 0], [5, 6]);
    expect(q[0]).toBeCloseTo(q[1]);
  });
});

describe("scale", () => {
  it("turns a 1/4 inch scale on a full-size PDF into feet per point", () => {
    const s = presetScale(4, '1/4" = 1\'-0"');
    // 1 inch of paper = 72 pt = 4 ft
    expect(72 * s.ftPerUnit).toBeCloseTo(4);
    // A half-size print: 1 inch of paper = 8 ft
    expect(72 * presetScale(4, "x", 50).ftPerUnit).toBeCloseTo(8);
  });
  it("calibrates from a known dimension", () => {
    const s = calibratedScale([0, 0], [100, 0], 25)!;
    expect(s.ftPerUnit).toBe(0.25);
    expect(calibratedScale([0, 0], [0, 0], 10)).toBeNull();
    expect(calibratedScale([0, 0], [1, 0], 0)).toBeNull();
  });
  it("reads lengths the way plans write them", () => {
    expect(parseFtIn("12'-6\"")).toBeCloseTo(12.5);
    expect(parseFtIn("12' 6\"")).toBeCloseTo(12.5);
    expect(parseFtIn("12'6")).toBeCloseTo(12.5);
    expect(parseFtIn("12 6")).toBeCloseTo(12.5);
    expect(parseFtIn("12.5")).toBeCloseTo(12.5);
    expect(parseFtIn("10'-3 1/2\"")).toBeCloseTo(10 + 3.5 / 12);
    expect(parseFtIn("150\"")).toBeCloseTo(12.5);
    expect(parseFtIn("3.048m")).toBeCloseTo(10);
    expect(parseFtIn("")).toBeNull();
    expect(parseFtIn("abc")).toBeNull();
    expect(parseFtIn("0")).toBeNull();
  });
  it("formats feet and inches", () => {
    expect(formatFtIn(12.5)).toBe("12'-6\"");
    expect(formatFtIn(10 + 3.5 / 12)).toBe("10'-3 1/2\"");
    expect(formatFtIn(0.999999)).toBe("1'-0\"");
  });
});

describe("totals", () => {
  const scale = { ftPerUnit: 0.5, label: "t" };
  it("scales lengths, areas and wall area", () => {
    const len: Measure = { id: "a", kind: "length", name: "Walls", color: "#f00", points: [[0, 0], [20, 0], [20, 10]], heightFt: 8 };
    expect(measureTotals(len, scale)).toEqual({ value: 15, wallSqFt: 120 });
    const area: Measure = { id: "b", kind: "area", name: "Room", color: "#f00", points: sq(20) };
    expect(measureTotals(area, scale)).toEqual({ value: 100, perimeterFt: 40 });
    const count: Measure = { id: "c", kind: "count", name: "Doors", color: "#f00", points: [[1, 1], [2, 2], [3, 3]] };
    expect(measureTotals(count, null)).toEqual({ value: 3 });
    expect(measureTotals(area, null).value).toBe(0);
  });
});

describe("equivalentRect", () => {
  it("keeps a rectangle as it is", () => {
    const r = equivalentRect(12 * 10, 44);
    expect(r.length).toBeCloseTo(12); expect(r.width).toBeCloseTo(10); expect(r.approx).toBe(false);
  });
  it("gives an L-shaped room the same wall length and floor area", () => {
    const r = equivalentRect(300, 80);
    expect(r.length * r.width).toBeCloseTo(300);
    expect(2 * (r.length + r.width)).toBeCloseTo(80);
  });
  it("falls back to a square of the same area for round shapes", () => {
    const c = equivalentRect(Math.PI * 100, 2 * Math.PI * 10); // circle r=10
    expect(c.approx).toBe(true);
    expect(c.length * c.width).toBeCloseTo(Math.PI * 100);
    expect(4 * c.length).toBeGreaterThan(2 * Math.PI * 10);
  });
});

describe("calcQuery", () => {
  const scale = { ftPerUnit: 1, label: "1" };
  const room1: Measure = { id: "r1", kind: "area", name: "Bed 1", color: "", points: [[0, 0], [12, 0], [12, 10], [0, 10]] };
  const room2: Measure = { id: "r2", kind: "area", name: "Bed 2", color: "", points: [[0, 0], [14, 0], [14, 12], [0, 12]] };
  const doors: Measure = { id: "d", kind: "count", name: "Doors", color: "", points: [[0, 0], [1, 1]] };
  const walls: Measure = { id: "w", kind: "length", name: "Walls", color: "", points: [[0, 0], [20, 0], [20, 30]] };
  const eaves: Measure = { id: "e", kind: "length", name: "Eaves", color: "", points: [[0, 0], [44, 0]] };
  const m = [room1, room2, doors, walls, eaves].map((x) => toMeasured(x, scale));
  const prefill = (calc: "drywall" | "paint" | "concrete" | "framing" | "roofing", q: string) =>
    parsePrefill(SPECS[calc].fields, new URLSearchParams(q));

  it("fills paint rooms, height and doors in fields the calculator accepts", () => {
    const { query } = calcQuery("paint", { rooms: ["r1", "r2"], doors: ["d"] }, m, 9);
    const v = prefill("paint", query);
    expect(v).toMatchObject({ rooms: "2", length: "12", width: "10", r2l: "14", r2w: "12", height: "9", doors: "2" });
  });
  it("fills drywall rooms", () => {
    const v = prefill("drywall", calcQuery("drywall", { rooms: ["r1"] }, m, 8).query);
    expect(v).toMatchObject({ rooms: "1", length: "12", width: "10", height: "8" });
  });
  it("fills a concrete slab with the same area", () => {
    const v = prefill("concrete", calcQuery("concrete", { slab: ["r1", "r2"] }, m).query);
    expect(parseFloat(String(v.length)) * parseFloat(String(v.width))).toBeCloseTo(120 + 168, 0);
  });
  it("fills framing wall length and counts each straight run as a wall", () => {
    const v = prefill("framing", calcQuery("framing", { wallLength: ["w"], openings: ["d"] }, m).query);
    expect(v).toMatchObject({ wallLength: "50", walls: "2", openings: "2" });
  });
  it("fills roofing sections and edges", () => {
    const v = prefill("roofing", calcQuery("roofing", { sections: ["r1", "r2"], eaves: ["e"] }, m).query);
    expect(v).toMatchObject({ sections: "2", length: "12", width: "10", s2l: "14", s2w: "12", eaves: "44" });
  });
  it("caps rooms at six and says so", () => {
    const many = Array.from({ length: 8 }, (_, i) => toMeasured({ ...room1, id: `x${i}` }, scale));
    const r = calcQuery("drywall", { rooms: many.map((x) => x.id) }, many);
    expect(new URLSearchParams(r.query).get("rooms")).toBe("6");
    expect(r.notes.length).toBe(1);
  });
});

describe("takeoffCsv", () => {
  it("escapes cells and blocks formulas", () => {
    const measure: Measure = { id: "a", kind: "count", name: "=HYPERLINK(\"x\")", color: "", points: [[0, 0]] };
    const csv = takeoffCsv([{ sheet: "A-101", measure, totals: { value: 1 }, scaleLabel: "" }]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
