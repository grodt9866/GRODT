import { ceilUp, fmt, n } from "./util";
import { roomList, type RoomsInput } from "./rooms";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

export type SheetSize = "4x8" | "4x10" | "4x12";
export const SHEET_SQFT: Record<SheetSize, number> = { "4x8": 32, "4x10": 40, "4x12": 48 };

/** Board type: regular 1/2", 5/8" Type X (fire-rated) or moisture-resistant 1/2". Each has its own price. */
export type BoardType = "half" | "typeX" | "mr";
export const BOARD_LABEL: Record<BoardType, string> = { half: "", typeX: ' 5/8" Type X', mr: " moisture-resistant" };

export interface DrywallInput extends RoomsInput {
  length: number;
  width: number;
  height: number;
  ceiling: boolean;
  sheet: SheetSize;
  openings: number;
  wastePct: number;
  /** Optional: outside corners to bead (count of full-height corners). Off unless entered. */
  outsideCorners?: number;
  /** Optional; regular 1/2" board when not set. */
  board?: BoardType;
  /** Optional: apply the waste % to mud, tape and screws too (off = the USG coverage figures as-is). */
  finishWaste?: boolean;
  /** Optional: a different sheet size for the ceiling ("same" or unset = the wall size). */
  ceilingSheet?: SheetSize | "same";
  /** Optional: Gypsum Association level of finish, 0–5. Level 4 when not set. */
  finishLevel?: FinishLevel;
}

/** Gypsum Association GA-214-2021 levels of finish. */
export type FinishLevel = 0 | 1 | 2 | 3 | 4 | 5;
export const FINISH_LEVELS: { level: FinishLevel; label: string; use: string; work: string }[] = [
  { level: 0, label: "Level 0: no finishing", use: "Temporary walls, or when the final finish isn't decided", work: "Board only. No tape, mud or accessories." },
  { level: 1, label: "Level 1: fire tape", use: "Attics, plenums, above ceilings and other hidden areas", work: "Tape set in mud at joints and inside corners. Tool marks and ridges are fine." },
  { level: 2, label: "Level 2: under tile, garages", use: "Under tile, garages, storage areas", work: "Tape wiped down with a thin coat; one coat on screws and corner bead." },
  { level: 3, label: "Level 3: heavy texture", use: "Medium or heavy texture, heavy-duty wallcovering", work: "Tape plus one more coat on joints; two coats on screws and bead." },
  { level: 4, label: "Level 4: flat paint, light texture", use: "Flat paint, light texture or wallpaper. The usual level for homes", work: "Tape plus two coats on flat joints, one on inside corners; three coats on screws and bead." },
  { level: 5, label: "Level 5: skim coat", use: "Gloss or dark paint, or walls hit by strong side light", work: "Level 4 plus a thin skim coat over the whole surface." },
];
export const finishLevelOf = (input: { finishLevel?: unknown }): FinishLevel => {
  const v = Math.round(Number(input.finishLevel));
  return v >= 0 && v <= 5 && String(input.finishLevel ?? "") !== "" ? (v as FinishLevel) : 4;
};

/** Room sizes as [length, width, wall height], room 1 first. */
export const drywallRooms = (input: DrywallInput) => roomList(input);

export const DRYWALL_DEFAULT_INPUT: DrywallInput = {
  length: 14, width: 12, height: 8, ceiling: true, sheet: "4x8", openings: 0, wastePct: 10, outsideCorners: 0, board: "half", rooms: 1, ceilingSheet: "same", finishWaste: false, finishLevel: 4,
};

const USG = "USG drywall finishing guide";
export const DRYWALL_RULES: RuleDef[] = [
  { key: "tapeFtPer1000", label: "Joint tape per 1,000 sq ft", unit: "ft", value: 370, source: USG },
  { key: "mudLbPer1000", label: "Joint compound per 1,000 sq ft", unit: "lb", value: 138, source: USG },
  { key: "screwsLbPer1000", label: "Screws per 1,000 sq ft", unit: "lb", value: 2.7, source: USG },
  { key: "bucketLb", label: "Joint compound per bucket", unit: "lb", value: 62, source: "Check your label" },
  { key: "rollFt", label: "Tape per roll", unit: "ft", value: 500, source: "Check your label" },
  { key: "beadStickFt", label: "Corner bead per stick", unit: "ft", value: 8, source: "Check your label" },
  { key: "skimSqftPerGal", label: "Level 5 skim coat (spray primer-surfacer) per gallon", unit: "sq ft", value: 100, source: "USG Tuff-Hide submittal J1613: 100–125 sq ft/gal at 15–20 mils wet" },
  { key: "skimPailGal", label: "Skim coat per pail", unit: "gal", value: 5, source: "Check your label" },
];

export interface DrywallResult extends CalcResult {
  wallArea: number;
  ceilingArea: number;
  area: number;
  sheets: number;
  tapeFt: number;
  tapeRolls: number;
  mudLb: number;
  buckets: number;
  screwsLb: number;
  beadSticks: number;
  finishLevel: FinishLevel;
  skimGal: number;
  skimPails: number;
}

export function calcDrywall(input: DrywallInput, rules: Rules = ruleDefaults(DRYWALL_RULES)): DrywallResult {
  const H = n(input.height);
  const waste = n(input.wastePct) / 100;
  const sheetSqft = SHEET_SQFT[input.sheet] ?? 32;
  const board: BoardType = input.board && input.board in BOARD_LABEL ? input.board : "half";

  const rooms = drywallRooms(input);
  const wallArea = rooms.reduce((s, [l, w, h]) => s + 2 * (l + w) * h, 0) + Math.max(0, n(input.extraArea));
  const ceilingArea = input.ceiling ? rooms.reduce((s, [l, w]) => s + l * w, 0) : 0;
  const area = Math.max(0, wallArea + ceilingArea - n(input.openings));

  // A separate ceiling size splits the board count: openings come off the walls.
  const ceilSize = input.ceiling && input.ceilingSheet && input.ceilingSheet !== "same" && input.ceilingSheet !== input.sheet && input.ceilingSheet in SHEET_SQFT ? input.ceilingSheet : null;
  const wallBoardArea = ceilSize ? Math.max(0, wallArea - n(input.openings)) : area;
  const sheets = ceilUp((wallBoardArea * (1 + waste)) / sheetSqft);
  const ceilingSheets = ceilSize ? ceilUp((ceilingArea * (1 + waste)) / SHEET_SQFT[ceilSize]) : 0;
  const finishArea = input.finishWaste ? area * (1 + waste) : area;
  const level = finishLevelOf(input);
  // Level 0 has no tape or mud. Levels 1–5 all embed tape in every joint.
  const taped = level >= 1;
  const tapeFt = taped ? (finishArea / 1000) * n(rules.tapeFtPer1000) : 0;
  const tapeRolls = n(rules.rollFt) ? ceilUp(tapeFt / rules.rollFt) : 0;
  // USG publishes one compound figure, for its standard three-coat finish (Level 4). Levels 1–3
  // use fewer coats, so the same figure is a safe upper limit there, not an exact amount.
  const mudLb = taped ? (finishArea / 1000) * n(rules.mudLbPer1000) : 0;
  const skimGal = level === 5 && n(rules.skimSqftPerGal) ? finishArea / rules.skimSqftPerGal : 0;
  const skimPails = n(rules.skimPailGal) ? ceilUp(skimGal / rules.skimPailGal) : 0;
  const buckets = n(rules.bucketLb) ? ceilUp(mudLb / rules.bucketLb) : 0;
  const screwsLb = ceilUp((finishArea / 1000) * n(rules.screwsLbPer1000));
  // One stick per corner per stick length of wall height (an 8 ft wall takes one 8 ft stick).
  const corners = n(input.outsideCorners);
  // Level 0 leaves accessories off (GA-214); Level 1 adds them only when specified.
  const beadSticks = level >= 1 && corners && n(rules.beadStickFt ?? 8) ? corners * ceilUp(H / n(rules.beadStickFt ?? 8)) : 0;

  return {
    wallArea, ceilingArea, area, sheets: sheets + ceilingSheets, tapeFt, tapeRolls, mudLb, buckets, screwsLb, beadSticks, finishLevel: level, skimGal, skimPails,
    stats: [
      ...(rooms.length > 1 ? [{ label: "Rooms", value: `${rooms.length}` }] : []),
      { label: "Wall area", value: `${fmt(wallArea)} sq ft` },
      { label: "Ceiling area", value: `${fmt(ceilingArea)} sq ft` },
      { label: "Area to cover", value: `${fmt(area)} sq ft` },
      { label: "Tape needed", value: `${fmt(tapeFt)} ft` },
      { label: "Mud needed", value: `${fmt(mudLb)} lb` },
      ...(skimGal > 0 ? [{ label: "Skim coat", value: `${fmt(skimGal, 1)} gal` }] : []),
      { label: "Finish level", value: `Level ${level}` },
    ],
    lines: [
      { priceKey: `drywall_sheet_${input.sheet}${board === "half" ? "" : "_" + board}`, name: `Drywall sheets ${input.sheet}${BOARD_LABEL[board]}${ceilSize ? " (walls)" : ""}`, qty: sheets, unit: "sheet",
        // Sheets hung sideways cover 4 ft per row, so a wall over 8 ft needs a third strip.
        ...(rooms.some(([, , h]) => h > 8) ? { note: "Walls over 8 ft need a third strip when hung sideways. For 9 ft walls, 54 in wide board covers it in two rows." } : {}) },
      ...(ceilSize ? [{ priceKey: `drywall_sheet_${ceilSize}${board === "half" ? "" : "_" + board}`, name: `Drywall sheets ${ceilSize}${BOARD_LABEL[board]} (ceiling)`, qty: ceilingSheets, unit: "sheet" }] : []),
      ...(taped ? [
        { priceKey: "drywall_mud_bucket", name: "Joint compound", qty: buckets, unit: "bucket",
          ...(level < 4 ? { note: `USG's figure is for a full Level 4 finish. Level ${level} uses fewer coats, so expect some left over.` } : {}) },
        { priceKey: "drywall_tape_roll", name: "Joint tape", qty: tapeRolls, unit: "roll" },
      ] : []),
      ...(skimPails > 0 ? [{ priceKey: "drywall_skim_pail", name: "Level 5 skim coat (spray primer-surfacer)", qty: skimPails, unit: "pail",
        note: "Skimming by hand with mud instead? USG gives no coverage figure for that, so ask your supplier." }] : []),
      { priceKey: "drywall_screws_lb", name: "Drywall screws", qty: screwsLb, unit: "lb" },
      ...(beadSticks > 0 ? [{ priceKey: "drywall_corner_bead", name: "Corner bead", qty: beadSticks, unit: "stick" }] : []),
    ],
  };
}
