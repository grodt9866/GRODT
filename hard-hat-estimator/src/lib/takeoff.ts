/**
 * Plan takeoff math: lengths, areas and counts measured on a plan sheet, and
 * turning them into pre-filled calculator links. Pure: no React, no browser APIs.
 *
 * Points are in sheet units: PDF points (1/72 in at the sheet's printed size) for
 * PDFs, image pixels for photos and scans. A sheet's scale says how many real
 * feet one sheet unit is.
 */
import type { CalculatorId } from "./jobs";

export type Pt = [number, number];
export type MeasureKind = "length" | "area" | "count";

export interface Measure {
  id: string;
  kind: MeasureKind;
  name: string;
  color: string;
  /** length: polyline; area: polygon (not closed, first point is not repeated); count: one point per item. */
  points: Pt[];
  /** Lengths only: wall height in ft, to get wall area (e.g. for drywall or paint). */
  heightFt?: number;
}

export interface SheetScale {
  /** Real feet per sheet unit. */
  ftPerUnit: number;
  /** How it was set, shown to the user, e.g. '1/4" = 1\'-0"' or "From 12'-0\" dimension". */
  label: string;
}

/* ---------- Geometry ---------- */

export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function polylineLength(pts: Pt[]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
}

/** Shoelace area of a simple polygon (any winding). */
export function polygonArea(pts: Pt[]): number {
  if (pts.length < 3) return 0;
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

export function polygonPerimeter(pts: Pt[]): number {
  if (pts.length < 2) return 0;
  return polylineLength(pts) + (pts.length > 2 ? dist(pts[pts.length - 1], pts[0]) : 0);
}

/**
 * "Straight lines" mode: lock the new point to the nearest 45° from the previous point,
 * keeping its distance along that direction. Plans are mostly square, so this keeps walls true.
 */
export function snapAngle(from: Pt, to: Pt): Pt {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len === 0) return to;
  const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const ux = Math.round(Math.cos(a) * 1e9) / 1e9, uy = Math.round(Math.sin(a) * 1e9) / 1e9;
  const along = dx * ux + dy * uy;
  return [from[0] + ux * along, from[1] + uy * along];
}

/* ---------- Scale ---------- */

/** PDF sheet units are points: 72 per inch of paper. */
export const PDF_UNITS_PER_INCH = 72;

/** Common drawing scales: real feet per inch of paper. Architectural, then engineering. */
export const SCALE_PRESETS: { label: string; ftPerInch: number }[] = [
  { label: '1/16" = 1\'-0"', ftPerInch: 16 },
  { label: '3/32" = 1\'-0"', ftPerInch: 32 / 3 },
  { label: '1/8" = 1\'-0"', ftPerInch: 8 },
  { label: '3/16" = 1\'-0"', ftPerInch: 16 / 3 },
  { label: '1/4" = 1\'-0"', ftPerInch: 4 },
  { label: '3/8" = 1\'-0"', ftPerInch: 8 / 3 },
  { label: '1/2" = 1\'-0"', ftPerInch: 2 },
  { label: '3/4" = 1\'-0"', ftPerInch: 4 / 3 },
  { label: '1" = 1\'-0"', ftPerInch: 1 },
  { label: '1-1/2" = 1\'-0"', ftPerInch: 2 / 3 },
  { label: '3" = 1\'-0"', ftPerInch: 1 / 3 },
  { label: "1\" = 10'", ftPerInch: 10 },
  { label: "1\" = 20'", ftPerInch: 20 },
  { label: "1\" = 30'", ftPerInch: 30 },
  { label: "1\" = 40'", ftPerInch: 40 },
  { label: "1\" = 50'", ftPerInch: 50 },
  { label: "1\" = 60'", ftPerInch: 60 },
  { label: "1\" = 100'", ftPerInch: 100 },
];

/** A preset scale on a PDF printed at full size. `printPct` corrects a set reduced to half size, etc. */
export function presetScale(ftPerInch: number, label: string, printPct = 100): SheetScale {
  const pct = printPct > 0 ? printPct : 100;
  return { ftPerUnit: (ftPerInch / PDF_UNITS_PER_INCH) * (100 / pct), label: pct === 100 ? label : `${label} at ${pct}%` };
}

/** Scale from a line drawn over a dimension the user knows. */
export function calibratedScale(a: Pt, b: Pt, realFt: number): SheetScale | null {
  const d = dist(a, b);
  if (!(d > 0) || !(realFt > 0)) return null;
  return { ftPerUnit: realFt / d, label: `From a ${formatFtIn(realFt)} dimension` };
}

/**
 * Read a length the way it's written on plans: 12'-6", 12' 6", 12.5, 12'6, 150" or 3.81m.
 * Returns feet, or null if it can't be read.
 */
export function parseFtIn(text: string): number | null {
  const s = text.trim().toLowerCase().replace(/[’′]/g, "'").replace(/[”″]/g, '"').replace(/\s+/g, " ");
  if (!s) return null;
  let m = s.match(/^(\d+(?:\.\d+)?)\s*m$/);
  if (m) return parseFloat(m[1]) / 0.3048;
  m = s.match(/^(\d+(?:\.\d+)?)\s*(?:"|in)$/);
  if (m) return parseFloat(m[1]) / 12;
  m = s.match(/^(\d+(?:\.\d+)?)\s*(?:'|ft)?(?:\s*-?\s*(\d+(?:\.\d+)?)(?:\s+(\d+)\/(\d+))?\s*(?:"|in)?)?$/);
  if (!m) return null;
  const ft = parseFloat(m[1]);
  let inches = m[2] ? parseFloat(m[2]) : 0;
  if (m[3] && m[4] && parseFloat(m[4]) > 0) inches += parseFloat(m[3]) / parseFloat(m[4]);
  // "12.5" with nothing else is feet; "12 6" is 12 ft 6 in.
  const v = ft + inches / 12;
  return Number.isFinite(v) && v > 0 ? v : null;
}

/** 12.5 -> 12'-6". Rounds to the nearest 1/4 inch. */
export function formatFtIn(ft: number): string {
  if (!Number.isFinite(ft) || ft <= 0) return "0'";
  let totalQ = Math.round(ft * 48); // quarter inches
  const feet = Math.floor(totalQ / 48);
  totalQ -= feet * 48;
  const inch = Math.floor(totalQ / 4), q = totalQ % 4;
  const frac = q === 0 ? "" : q === 2 ? " 1/2" : ` ${q}/4`;
  return `${feet}'-${inch}${frac}"`;
}

/* ---------- Totals ---------- */

export interface MeasureTotals {
  /** length: total ft; area: sq ft; count: items. */
  value: number;
  /** Area only: perimeter ft. */
  perimeterFt?: number;
  /** Length with a height: wall sq ft. */
  wallSqFt?: number;
}

export function measureTotals(m: Measure, scale: SheetScale | null | undefined): MeasureTotals {
  if (m.kind === "count") return { value: m.points.length };
  const k = scale?.ftPerUnit ?? 0;
  if (m.kind === "length") {
    const value = polylineLength(m.points) * k;
    return m.heightFt && m.heightFt > 0 ? { value, wallSqFt: value * m.heightFt } : { value };
  }
  return { value: polygonArea(m.points) * k * k, perimeterFt: polygonPerimeter(m.points) * k };
}

export function formatTotal(m: Measure, t: MeasureTotals): string {
  if (m.kind === "count") return `${t.value} ${t.value === 1 ? "item" : "items"}`;
  if (m.kind === "length") return `${formatFtIn(t.value)}${t.wallSqFt !== undefined ? ` · ${round(t.wallSqFt, 0).toLocaleString("en-US")} sq ft of wall` : ""}`;
  return `${round(t.value, 1).toLocaleString("en-US")} sq ft · ${formatFtIn(t.perimeterFt ?? 0)} around`;
}

export const round = (x: number, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;

/**
 * A rectangle with the same area and perimeter as a room outline, so an L-shaped room
 * gets the right wall and ceiling area from a length × width calculator. Very round or
 * many-sided outlines (a round bay, an octagon) have less wall than any rectangle of the
 * same area; those come back as the square of the same floor area with `approx`, which
 * errs toward a little more wall (13% at most, for a circle).
 */
export function equivalentRect(area: number, perimeter: number): { length: number; width: number; approx: boolean } {
  if (!(area > 0)) return { length: 0, width: 0, approx: false };
  const half = perimeter / 2;
  const disc = half * half - 4 * area;
  if (disc >= 0) {
    const r = Math.sqrt(disc);
    return { length: (half + r) / 2, width: (half - r) / 2, approx: false };
  }
  const side = Math.sqrt(area);
  return { length: side, width: side, approx: true };
}

/* ---------- Sending to a calculator ---------- */

/** What a calculator field can take from a takeoff. "rooms" takes area outlines, up to 6. */
export interface CalcTarget {
  key: string;
  label: string;
  kind: MeasureKind | "rooms" | "height";
  hint?: string;
}

export const CALC_TARGETS: Partial<Record<CalculatorId, CalcTarget[]>> = {
  drywall: [
    { key: "rooms", label: "Rooms (room outlines)", kind: "rooms", hint: "Each area becomes a room: wall length from its outline, ceiling from its area." },
    { key: "height", label: "Wall height", kind: "height" },
    { key: "outsideCorners", label: "Outside corners", kind: "count" },
  ],
  paint: [
    { key: "rooms", label: "Rooms (room outlines)", kind: "rooms", hint: "Each area becomes a room: wall length from its outline, ceiling from its area." },
    { key: "height", label: "Wall height", kind: "height" },
    { key: "doors", label: "Doors", kind: "count" },
    { key: "windows", label: "Windows", kind: "count" },
  ],
  concrete: [
    { key: "slab", label: "Slab area", kind: "area" },
    { key: "holes", label: "Post holes / footings", kind: "count" },
  ],
  framing: [
    { key: "wallLength", label: "Wall length", kind: "length", hint: "Trace each wall run. Add several to total them." },
    { key: "corners", label: "Outside corners", kind: "count" },
    { key: "tees", label: "T-intersections", kind: "count" },
    { key: "openings", label: "Openings (doors/windows)", kind: "count" },
  ],
  roofing: [
    { key: "sections", label: "Roof footprint (incl. overhang)", kind: "rooms", hint: "Trace each roof section from the roof plan; up to 6. Pitch is set in the calculator." },
    { key: "eaves", label: "Eaves", kind: "length" },
    { key: "rakes", label: "Rakes", kind: "length" },
    { key: "ridges", label: "Ridges", kind: "length" },
    { key: "hips", label: "Hips", kind: "length" },
    { key: "valleys", label: "Valleys", kind: "length" },
  ],
};

export const MAX_ROOMS = 6;

export interface MeasuredValue {
  id: string; kind: MeasureKind; totals: MeasureTotals; name: string;
  /** Lengths: straight runs in the line (points - 1). Framing counts each as a wall. */
  segments?: number;
}

export const toMeasured = (m: Measure, scale: SheetScale | null | undefined): MeasuredValue => ({
  id: m.id, kind: m.kind, name: m.name, totals: measureTotals(m, scale), segments: m.kind === "length" ? Math.max(0, m.points.length - 1) : undefined,
});

/**
 * Build the calculator link query (the same ?key=value links videos use) from picked measurements.
 * `picks` maps a target key to measurement ids; several are added up (rooms/sections take one each).
 */
export function calcQuery(calc: CalculatorId, picks: Record<string, string[]>, measured: MeasuredValue[], wallHeightFt = 8): { query: string; notes: string[] } {
  const by = new Map(measured.map((m) => [m.id, m]));
  const pick = (key: string) => (picks[key] ?? []).map((id) => by.get(id)).filter((m): m is MeasuredValue => !!m);
  const sum = (key: string) => pick(key).reduce((s, m) => s + m.totals.value, 0);
  const p = new URLSearchParams();
  const notes: string[] = [];
  const num = (k: string, v: number, d = 2) => { if (v > 0) p.set(k, String(round(Math.min(v, 100000), d))); };

  const roomsFrom = (key: string, lk: (i: number) => string, wk: (i: number) => string, countKey: string) => {
    const rooms = pick(key).filter((m) => m.kind === "area");
    if (rooms.length > MAX_ROOMS) notes.push(`Only the first ${MAX_ROOMS} outlines were used; the calculator takes ${MAX_ROOMS}.`);
    let approx = false;
    rooms.slice(0, MAX_ROOMS).forEach((m, i) => {
      const r = equivalentRect(m.totals.value, m.totals.perimeterFt ?? 0);
      num(lk(i), r.length); num(wk(i), r.width);
      approx ||= r.approx;
    });
    if (approx) notes.push("A round or many-sided outline went in as a square of the same area, so its wall length is a little high.");
    if (rooms.length) p.set(countKey, String(Math.min(rooms.length, MAX_ROOMS)));
    return { used: Math.min(rooms.length, MAX_ROOMS) };
  };

  if (calc === "drywall" || calc === "paint") {
    const h = wallHeightFt > 0 ? wallHeightFt : 8;
    num("height", h);
    const { used } = roomsFrom("rooms", (i) => (i === 0 ? "length" : `r${i + 1}l`), (i) => (i === 0 ? "width" : `r${i + 1}w`), "rooms");
    // Clear stale extra room heights so every room uses the wall height above.
    for (let i = 2; i <= used; i++) p.set(`r${i}h`, "0");
    if (calc === "drywall") num("outsideCorners", sum("outsideCorners"), 0);
    else { num("doors", sum("doors"), 0); num("windows", sum("windows"), 0); }
  } else if (calc === "concrete") {
    const slab = sum("slab");
    if (slab > 0) {
      const perim = pick("slab").reduce((s, m) => s + (m.totals.perimeterFt ?? 0), 0);
      const r = pick("slab").length === 1 ? equivalentRect(slab, perim) : { length: Math.sqrt(slab), width: Math.sqrt(slab), approx: false };
      // Concrete only uses length × width, so any rectangle of the same area gives the same yards.
      const l = round(r.length, 2), w = round(slab / Math.max(l, 0.01), 2);
      num("length", l); num("width", w);
    }
    const holes = sum("holes");
    if (picks.holes?.length) p.set("holes", String(holes));
  } else if (calc === "framing") {
    num("wallLength", sum("wallLength"), 1);
    const walls = pick("wallLength").reduce((s, m) => s + Math.max(1, m.segments ?? 1), 0);
    if (walls) p.set("walls", String(walls));
    for (const k of ["corners", "tees", "openings"]) if (picks[k]?.length) p.set(k, String(sum(k)));
  } else if (calc === "roofing") {
    roomsFrom("sections", (i) => (i === 0 ? "length" : `s${i + 1}l`), (i) => (i === 0 ? "width" : `s${i + 1}w`), "sections");
    for (const k of ["eaves", "rakes", "ridges", "hips", "valleys"]) if (picks[k]?.length) num(k, sum(k), 1);
  }
  const s = p.toString();
  return { query: s ? `?${s}` : "", notes };
}

/* ---------- Export ---------- */

const csvCell = (v: string | number) => {
  const s = String(v);
  // Stop spreadsheet apps treating a name like "=cmd" as a formula.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function takeoffCsv(rows: { sheet: string; measure: Measure; totals: MeasureTotals; scaleLabel: string }[]): string {
  const head = ["Sheet", "Name", "Type", "Quantity", "Unit", "Perimeter (ft)", "Wall height (ft)", "Wall area (sq ft)", "Scale"];
  const lines = rows.map(({ sheet, measure: m, totals: t, scaleLabel }) => [
    sheet, m.name, m.kind, m.kind === "count" ? t.value : round(t.value, 2), m.kind === "count" ? "ea" : m.kind === "length" ? "ft" : "sq ft",
    t.perimeterFt !== undefined ? round(t.perimeterFt, 2) : "", m.heightFt ?? "", t.wallSqFt !== undefined ? round(t.wallSqFt, 1) : "", m.kind === "count" ? "" : scaleLabel,
  ].map(csvCell).join(","));
  return [head.join(","), ...lines].join("\n") + "\n";
}
