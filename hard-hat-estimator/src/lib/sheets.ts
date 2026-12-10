/**
 * Plan room rules: sheet numbers, disciplines and revisions. Pure: no React, no browser APIs.
 */
import type { Measure, SheetScale } from "./takeoff";

export interface Sheet {
  id: string;
  /** The job this sheet belongs to; unset = not in a job yet. */
  jobId?: string;
  /** e.g. "A-101". */
  number: string;
  title: string;
  discipline: string;
  /** Revision label, e.g. "0", "1", "B". */
  revision: string;
  /** The newer revision that replaced this one; unset = current. */
  supersededBy?: string;
  /** The uploaded file in this device's plan storage, and which page of it this sheet is (0-based). */
  fileId: string;
  fileName: string;
  page: number;
  kind: "pdf" | "image";
  /** Sheet size in sheet units (PDF points or image pixels). */
  width: number;
  height: number;
  scale?: SheetScale;
  measures: Measure[];
  notes?: string;
  uploadedAt: string;
}

export const DISCIPLINES: { prefix: string; name: string }[] = [
  { prefix: "G", name: "General" }, { prefix: "CS", name: "General" },
  { prefix: "H", name: "Hazardous materials" }, { prefix: "V", name: "Survey" }, { prefix: "B", name: "Geotechnical" },
  { prefix: "C", name: "Civil" }, { prefix: "L", name: "Landscape" }, { prefix: "S", name: "Structural" },
  { prefix: "AD", name: "Architectural" }, { prefix: "A", name: "Architectural" }, { prefix: "ID", name: "Interiors" }, { prefix: "I", name: "Interiors" },
  { prefix: "Q", name: "Equipment" }, { prefix: "FP", name: "Fire protection" }, { prefix: "F", name: "Fire protection" },
  { prefix: "P", name: "Plumbing" }, { prefix: "M", name: "Mechanical" }, { prefix: "E", name: "Electrical" },
  { prefix: "T", name: "Telecom" }, { prefix: "R", name: "Resource" }, { prefix: "X", name: "Other" }, { prefix: "Z", name: "Contractor/shop drawings" },
];

/** Order disciplines the way a plan set is bound. */
export const DISCIPLINE_ORDER = ["General", "Hazardous materials", "Survey", "Geotechnical", "Civil", "Landscape", "Structural", "Architectural", "Interiors",
  "Equipment", "Fire protection", "Plumbing", "Mechanical", "Electrical", "Telecom", "Resource", "Other", "Contractor/shop drawings", "Photos & sketches"];

/** Discipline from a sheet number's letters (National CAD Standard designators): "A-101" -> Architectural. */
export function disciplineFor(number: string): string {
  const m = number.trim().toUpperCase().match(/^([A-Z]{1,2})[-.\s]?\d/);
  if (!m) return "Other";
  const letters = m[1];
  return DISCIPLINES.find((d) => d.prefix === letters)?.name ?? DISCIPLINES.find((d) => d.prefix === letters[0])?.name ?? "Other";
}

/** Looks like a sheet number: A-101, A101, S2.1, M-001A, FP-1, E3. */
export const SHEET_NO = /^[A-Z]{1,2}[-.\s]?\d{1,3}(?:\.\d{1,2})?[A-Z]?$/;

export interface TextItem { str: string; x: number; y: number; size: number }

/**
 * Guess a sheet's number and title from the text on a PDF page (y goes up, like PDF space).
 * Title blocks sit along the bottom or right edge; the sheet number is usually the biggest
 * number-like text there. Returns null fields when nothing fits; the user can edit both.
 */
export function guessSheetInfo(items: TextItem[], width: number, height: number): { number: string | null; title: string | null } {
  const inBlock = (t: TextItem) => t.x > width * 0.55 || t.y < height * 0.3;
  const clean = items.map((t) => ({ ...t, str: t.str.trim().replace(/\s+/g, " ") })).filter((t) => t.str);
  const nums = clean.filter((t) => SHEET_NO.test(t.str.toUpperCase()) && inBlock(t));
  // Prefer big text near the bottom-right corner.
  const score = (t: TextItem) => t.size * 4 + (t.x / width) * 10 + (1 - t.y / height) * 10;
  nums.sort((a, b) => score(b) - score(a));
  const num = nums[0] ?? null;
  let title: string | null = null;
  if (num) {
    const near = clean.filter((t) => t !== num && inBlock(t) && /[A-Za-z]{3}/.test(t.str) && t.str.length >= 4 && t.str.length <= 60
      && !SHEET_NO.test(t.str.toUpperCase()) && !/^(sheet|drawing|title|scale|date|project|drawn|checked|no\.?|rev(ision)?|job|by)\b/i.test(t.str)
      && Math.hypot(t.x - num.x, t.y - num.y) < Math.max(width, height) * 0.25);
    near.sort((a, b) => b.size - a.size || Math.hypot(a.x - num.x, a.y - num.y) - Math.hypot(b.x - num.x, b.y - num.y));
    title = near[0]?.str ?? null;
  }
  return { number: num ? normalizeSheetNo(num.str) : null, title };
}

export const normalizeSheetNo = (s: string) => s.trim().toUpperCase().replace(/\s+/g, "");

/** Next revision label: 0 -> 1, 9 -> 10, A -> B, Z -> AA, "" -> 1. */
export function nextRevision(rev: string): string {
  const r = rev.trim();
  if (/^\d+$/.test(r)) return String(parseInt(r, 10) + 1);
  if (/^[A-Z]+$/i.test(r)) {
    const up = r.toUpperCase().split("");
    let i = up.length - 1;
    while (i >= 0) {
      if (up[i] !== "Z") { up[i] = String.fromCharCode(up[i].charCodeAt(0) + 1); return up.join(""); }
      up[i] = "A"; i--;
    }
    return "A" + up.join("");
  }
  return "1";
}

/** The sheet a new upload with this number replaces: same job, same number, still current. */
export function currentWithNumber(sheets: Sheet[], jobId: string | undefined, number: string): Sheet | undefined {
  const key = (x: string) => normalizeSheetNo(x).replace(/-/g, "");
  const n = key(number);
  return sheets.find((s) => !s.supersededBy && (s.jobId ?? "") === (jobId ?? "") && key(s.number) === n);
}

/** Older revisions of a sheet, newest first. */
export function history(sheets: Sheet[], sheet: Sheet): Sheet[] {
  const out: Sheet[] = [];
  let cur: Sheet | undefined = sheets.find((s) => s.supersededBy === sheet.id);
  const seen = new Set([sheet.id]);
  while (cur && !seen.has(cur.id)) { out.push(cur); seen.add(cur.id); const id = cur.id; cur = sheets.find((s) => s.supersededBy === id); }
  return out;
}

/** Natural order for sheet numbers: A-2 before A-10. */
export function compareSheetNo(a: string, b: string): number {
  return a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });
}

/** Group sheets by discipline in plan-set order, sheets sorted by number. */
export function groupByDiscipline(sheets: Sheet[]): { discipline: string; sheets: Sheet[] }[] {
  const map = new Map<string, Sheet[]>();
  for (const s of sheets) map.set(s.discipline, [...(map.get(s.discipline) ?? []), s]);
  const rank = (d: string) => { const i = DISCIPLINE_ORDER.indexOf(d); return i < 0 ? DISCIPLINE_ORDER.length : i; };
  return [...map.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([discipline, list]) => ({ discipline, sheets: list.sort((x, y) => compareSheetNo(x.number, y.number)) }));
}

/** A sheet's file-name stem, for a photo or a PDF without a readable sheet number. */
export function stemOf(fileName: string): string {
  return fileName.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").trim().slice(0, 60) || "Sheet";
}
