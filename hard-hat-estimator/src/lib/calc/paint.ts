import { ceilUp, fmt, n } from "./util";
import { roomList, type RoomsInput } from "./rooms";
import type { CalcResult, RuleDef, Rules } from "./types";
import { ruleDefaults } from "./types";

export interface PaintInput extends RoomsInput {
  length: number;
  width: number;
  height: number;
  doors: number;
  windows: number;
  ceiling: boolean;
  coats: number;
  prime: boolean;
}

export const PAINT_DEFAULT_INPUT: PaintInput = {
  length: 14, width: 12, height: 8, doors: 1, windows: 2, ceiling: true, coats: 2, prime: false, rooms: 1,
};

export const PAINT_RULES: RuleDef[] = [
  { key: "doorSqft", label: "Area of one door", unit: "sq ft", value: 21, source: "Standard 3×7 ft door" },
  { key: "windowSqft", label: "Area of one window", unit: "sq ft", value: 15, source: "Typical window opening" },
  { key: "coverage", label: "Paint coverage", unit: "sq ft/gal", value: 350, source: "Paint makers list 250–400 sq ft/gal — check your can" },
  { key: "primerCoverage", label: "Primer coverage", unit: "sq ft/gal", value: 300, source: "Typical primer label — check your can" },
];

export interface PaintResult extends CalcResult {
  wallArea: number;
  ceilingArea: number;
  wallGallons: number;
  ceilingGallons: number;
  primerGallons: number;
}

export function calcPaint(input: PaintInput, rules: Rules = ruleDefaults(PAINT_RULES)): PaintResult {
  const rooms = roomList(input);
  const coats = n(input.coats);
  const cov = n(rules.coverage);

  const wallArea = Math.max(0, rooms.reduce((s, [l, w, h]) => s + 2 * (l + w) * h, 0) + Math.max(0, n(input.extraArea)) - n(input.doors) * n(rules.doorSqft) - n(input.windows) * n(rules.windowSqft));
  const ceilingArea = input.ceiling ? rooms.reduce((s, [l, w]) => s + l * w, 0) : 0;
  const wallGallons = cov ? ceilUp((wallArea * coats) / cov) : 0;
  const ceilingGallons = cov ? ceilUp((ceilingArea * coats) / cov) : 0;
  const primerGallons = input.prime && n(rules.primerCoverage) ? ceilUp((wallArea + ceilingArea) / rules.primerCoverage) : 0;

  const lines = [
    { priceKey: "paint_wall_gal", name: "Wall paint", qty: wallGallons, unit: "gallon" },
    { priceKey: "paint_ceiling_gal", name: "Ceiling paint", qty: ceilingGallons, unit: "gallon" },
  ];
  if (input.prime) lines.push({ priceKey: "paint_primer_gal", name: "Primer", qty: primerGallons, unit: "gallon" });

  return {
    wallArea, ceilingArea, wallGallons, ceilingGallons, primerGallons,
    stats: [
      ...(rooms.length > 1 ? [{ label: "Rooms", value: `${rooms.length}` }] : []),
      { label: "Wall area to paint", value: `${fmt(wallArea)} sq ft` },
      { label: "Ceiling area", value: `${fmt(ceilingArea)} sq ft` },
      { label: "Coats", value: `${fmt(coats)}` },
    ],
    lines: lines.filter((l) => l.qty > 0 || l.priceKey === "paint_wall_gal"),
  };
}
