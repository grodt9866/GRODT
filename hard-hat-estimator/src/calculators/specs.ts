import {
  calcConcrete, calcDrywall, calcTile, tileAreas, FINISH_LEVELS, TILE_DEFAULT_INPUT, TILE_RULES, TROWEL_LABEL, type TileInput, drywallRooms, roomList, describeRooms, calcFraming, calcPaint, calcRoofing,
  CONCRETE_DEFAULT_INPUT, CONCRETE_RULES, DRYWALL_DEFAULT_INPUT, DRYWALL_RULES, FRAMING_DEFAULT_INPUT, FRAMING_RULES,
  PAINT_DEFAULT_INPUT, PAINT_RULES, PITCHES, ROOFING_DEFAULT_INPUT, ROOFING_RULES,
  type CalcResult, type ConcreteInput, type DrywallInput, type FramingInput, type PaintInput, type RoofingInput,
  type RuleDef, type Rules,
} from "@/lib/calc";
import type { CalculatorId } from "@/lib/jobs";

/** Raw form state: numbers are kept as typed strings, choices as their values. */
export type RawValue = string | number | boolean;
export type RawInputs = Record<string, RawValue>;

export type Field =
  | { type: "number"; key: string; label: string; unit?: string; hint?: string; stepper?: boolean; step?: number; full?: boolean; showIf?: (r: RawInputs) => boolean }
  | { type: "toggle"; key: string; label: string; showIf?: (r: RawInputs) => boolean }
  | { type: "segmented" | "select"; key: string; label: string; options: { value: string | number; label: string }[]; showIf?: (r: RawInputs) => boolean };

export interface CalcSpec {
  id: CalculatorId;
  title: string;
  blurb: string;
  fields: Field[];
  defaults: Record<string, RawValue>;
  rules: RuleDef[];
  compute: (input: never, rules: Rules) => CalcResult;
  /** Optional fields tucked under "More options" (opened automatically when any is in use). */
  advanced?: string[];
  /** One-line description used when saving to a job. */
  describe: (input: Record<string, never>) => string;
}

/** Turn raw form values into the numbers/choices a calc module expects. */
export function toInput(spec: CalcSpec, raw: RawInputs): Record<string, never> {
  const out: Record<string, unknown> = {};
  for (const f of spec.fields) {
    const v = raw[f.key] ?? spec.defaults[f.key];
    out[f.key] = f.type === "number" ? parseFloat(String(v)) || 0 : v;
  }
  return out as Record<string, never>;
}

/** Rooms 2–6 for drywall and paint: length, width and an optional wall height. */
const roomFields = (hint: string): Field[] => [
  { type: "number", key: "rooms", label: "Rooms", stepper: true, full: true, hint },
  { type: "number", key: "length", label: "Room length", unit: "ft" },
  { type: "number", key: "width", label: "Room width", unit: "ft" },
  ...[2, 3, 4, 5, 6].flatMap((i): Field[] => {
    const showIf = (r: RawInputs) => (parseFloat(String(r.rooms)) || 1) >= i;
    return [
      { type: "number", key: `r${i}l`, label: `Room ${i} length`, unit: "ft", showIf },
      { type: "number", key: `r${i}w`, label: `Room ${i} width`, unit: "ft", showIf },
      { type: "number", key: `r${i}h`, label: `Room ${i} wall height (if different)`, unit: "ft", showIf },
    ];
  }),
  { type: "number", key: "extraArea", label: "Extra wall area (optional)", unit: "sq ft", full: true, hint: "Closets, soffits, bulkheads or a short wall the rooms above don't cover. Measure it and add it here." },
];
const roomDefaults = { extraArea: 0, ...Object.fromEntries([2, 3, 4, 5, 6].flatMap((i) => [[`r${i}l`, ""], [`r${i}w`, ""], [`r${i}h`, ""]])) };

const isTile = (r: RawInputs) => r.material !== "plank";

const waste: Field = { type: "number", key: "wastePct", label: "Waste", unit: "%", hint: "Extra for cuts and mistakes. 10% suits simple rooms; add more for lots of angles." };

export const SPECS: Record<CalculatorId, CalcSpec> = {
  drywall: {
    advanced: ["ceilingSheet", "outsideCorners", "extraArea", "finishWaste"],
    id: "drywall", title: "Drywall", blurb: "Sheets, mud, tape, screws",
    defaults: { ...DRYWALL_DEFAULT_INPUT, ...roomDefaults },
    rules: DRYWALL_RULES,
    compute: calcDrywall as CalcSpec["compute"],
    fields: [
      ...roomFields("Add rooms to get one board count for the whole job. Leave a room's height blank to use the wall height below."),
      { type: "number", key: "height", label: "Wall height", unit: "ft" },
      { type: "toggle", key: "ceiling", label: "Include ceiling?" },
      { type: "segmented", key: "sheet", label: "Sheet size", options: [{ value: "4x8", label: "4×8" }, { value: "4x10", label: "4×10" }, { value: "4x12", label: "4×12" }] },
      { type: "segmented", key: "ceilingSheet", label: "Ceiling sheet size", showIf: (r) => Boolean(r.ceiling), options: [{ value: "same", label: "Same" }, { value: "4x8", label: "4×8" }, { value: "4x10", label: "4×10" }, { value: "4x12", label: "4×12" }] },
      { type: "select", key: "board", label: "Board", options: [{ value: "half", label: 'Regular 1/2"' }, { value: "typeX", label: '5/8" Type X (fire-rated)' }, { value: "mr", label: "Moisture-resistant (baths)" }] },
      { type: "number", key: "openings", label: "Big openings to subtract", unit: "sq ft", hint: "Only large openings like a garage door or slider. Leave small doors and windows in: their cutoffs are rarely reusable." },
      { type: "number", key: "outsideCorners", label: "Outside corners (optional)", stepper: true, hint: "Adds corner bead, one stick per corner per 8 ft of wall height. Leave at 0 to skip." },
      waste,
      { type: "toggle", key: "finishWaste", label: "Add waste to mud, tape & screws?" },
      { type: "select", key: "finishLevel", label: "Finish level (Gypsum Association)", options: FINISH_LEVELS.map((l) => ({ value: l.level, label: l.label })) },
    ],
    describe: (i) => {
      const d = i as unknown as DrywallInput;
      const rooms = drywallRooms(d);
      const size = rooms.length > 1 ? `${rooms.length} rooms (${describeRooms(rooms)}), ${d.height} ft walls` : `${d.length}×${d.width}×${d.height} ft`;
      const lvl = Math.round(Number(d.finishLevel ?? 4));
      return `Drywall ${size}${d.ceiling ? " + ceiling" : ""}, ${d.sheet} sheets${Number.isFinite(lvl) && lvl !== 4 ? `, Level ${lvl} finish` : ""}`;
    },
  },
  paint: {
    advanced: ["extraArea"],
    id: "paint", title: "Paint", blurb: "Gallons for walls, ceiling, primer",
    defaults: { ...PAINT_DEFAULT_INPUT, ...roomDefaults },
    rules: PAINT_RULES,
    compute: calcPaint as CalcSpec["compute"],
    fields: [
      ...roomFields("Add rooms to get one paint order for the whole job. Leave a room's height blank to use the wall height below."),
      { type: "number", key: "height", label: "Wall height", unit: "ft" },
      { type: "number", key: "doors", label: "Doors (all rooms)", stepper: true },
      { type: "number", key: "windows", label: "Windows (all rooms)", stepper: true },
      { type: "number", key: "coats", label: "Coats", stepper: true },
      { type: "toggle", key: "ceiling", label: "Paint ceiling?" },
      { type: "toggle", key: "prime", label: "Prime first?" },
    ],
    describe: (i) => {
      const d = i as unknown as PaintInput;
      const rooms = roomList(d);
      const size = rooms.length > 1 ? `${rooms.length} rooms (${describeRooms(rooms)}), ${d.height} ft walls` : `${d.length}×${d.width}×${d.height} ft`;
      return `Paint ${size}, ${d.coats} coats${d.ceiling ? " + ceiling" : ""}${d.prime ? " + primer" : ""}`;
    },
  },
  concrete: {
    id: "concrete", title: "Concrete", blurb: "Slabs, post holes, bags or yards",
    defaults: { ...CONCRETE_DEFAULT_INPUT },
    rules: CONCRETE_RULES,
    compute: calcConcrete as CalcSpec["compute"],
    fields: [
      { type: "number", key: "length", label: "Slab length", unit: "ft" },
      { type: "number", key: "width", label: "Slab width", unit: "ft" },
      { type: "number", key: "thicknessIn", label: "Slab thickness", unit: "in" },
      { type: "number", key: "holes", label: "Post holes", stepper: true },
      { type: "number", key: "holeDiaIn", label: "Hole diameter", unit: "in" },
      { type: "number", key: "holeDepthIn", label: "Hole depth", unit: "in" },
      waste,
      { type: "segmented", key: "buyAs", label: "Buy as", options: [{ value: "bags", label: "Bags" }, { value: "readymix", label: "Ready-mix" }] },
      { type: "segmented", key: "bagSize", label: "Bag size", options: [{ value: "80", label: "80 lb" }, { value: "60", label: "60 lb" }], showIf: (r) => r.buyAs === "bags" },
    ],
    describe: (i) => {
      const d = i as unknown as ConcreteInput;
      const parts = [];
      if (d.length && d.width && d.thicknessIn) parts.push(`${d.length}×${d.width} ft slab, ${d.thicknessIn}"`);
      if (d.holes) parts.push(`${d.holes} post holes ${d.holeDiaIn}"×${d.holeDepthIn}"`);
      return `Concrete: ${parts.join(" + ") || "—"}`;
    },
  },
  framing: {
    advanced: ["platesPerWall", "plateStockFt"],
    id: "framing", title: "Framing", blurb: "Studs and plates for walls",
    defaults: { ...FRAMING_DEFAULT_INPUT },
    rules: FRAMING_RULES,
    compute: calcFraming as CalcSpec["compute"],
    fields: [
      { type: "number", key: "wallLength", label: "Total wall length", unit: "ft" },
      { type: "number", key: "walls", label: "Number of walls", stepper: true },
      { type: "segmented", key: "spacing", label: "Stud spacing", options: [{ value: 16, label: '16" O.C.' }, { value: 24, label: '24" O.C.' }] },
      { type: "number", key: "corners", label: "Outside corners", stepper: true },
      { type: "number", key: "tees", label: "T-intersections", stepper: true },
      { type: "number", key: "openings", label: "Openings (doors/windows)", stepper: true },
      { type: "number", key: "platesPerWall", label: "Plates per wall", stepper: true, hint: "Usually 3: one bottom plate and a doubled top plate." },
      { type: "number", key: "plateStockFt", label: "Plate stock length", unit: "ft" },
      waste,
    ],
    describe: (i) => {
      const d = i as unknown as FramingInput;
      return `Framing ${d.wallLength} ft of wall, ${d.walls} walls, ${d.spacing}" O.C.`;
    },
  },
  roofing: {
    advanced: ["measuredSquares", "iceWater", "nails", "pipeBoots", "vents", "stepFlashingFt", "ridgeVentFt", "valleyMetal", "sealantTubes", "tearOffLayers", "deckingSheets"],
    id: "roofing", title: "Roofing", blurb: "Shingles, starter, ridge, underlayment",
    defaults: { ...ROOFING_DEFAULT_INPUT, ...Object.fromEntries([2, 3, 4, 5, 6].flatMap((i) => [[`s${i}l`, ""], [`s${i}w`, ""], [`s${i}p`, 0]])) },
    rules: ROOFING_RULES,
    compute: calcRoofing as CalcSpec["compute"],
    fields: [
      { type: "number", key: "measuredSquares", label: "Measured squares (optional)", step: 0.1, full: true, hint: "Have a measurement report? Enter its total squares (sloped area ÷ 100) and the footprint is ignored for area. Edges below still count." },
      { type: "number", key: "sections", label: "Roof sections", stepper: true, full: true, hint: "Add sections for an L-shaped house, a garage or a porch roof. Enter the eaves, rakes, ridges and hips for the whole roof below." },
      { type: "number", key: "length", label: "Footprint length (incl. overhang)", unit: "ft" },
      { type: "number", key: "width", label: "Footprint width (incl. overhang)", unit: "ft" },
      { type: "select", key: "pitch", label: "Roof pitch", options: PITCHES.map((p) => ({ value: p, label: `${p}/12` })) },
      ...[2, 3, 4, 5, 6].flatMap((i): Field[] => {
        const showIf = (r: RawInputs) => (parseFloat(String(r.sections)) || 1) >= i;
        return [
          { type: "number", key: `s${i}l`, label: `Section ${i} length`, unit: "ft", showIf },
          { type: "number", key: `s${i}w`, label: `Section ${i} width`, unit: "ft", showIf },
          { type: "select", key: `s${i}p`, label: `Section ${i} pitch`, showIf, options: [{ value: 0, label: "Same as main roof" }, ...PITCHES.map((p) => ({ value: p, label: `${p}/12` }))] },
        ];
      }),
      { type: "number", key: "eaves", label: "Eaves (flat)", unit: "ft", hint: "Bottom edges where the gutters go, measured flat from the ground plan." },
      { type: "number", key: "rakes", label: "Rakes (flat)", unit: "ft", hint: "Sloped gable edges, measured flat. A simple gable has 4." },
      { type: "number", key: "ridges", label: "Ridges", unit: "ft" },
      { type: "number", key: "hips", label: "Hips (flat)", unit: "ft", hint: "Outside sloped ridges on a hip roof. 0 for a plain gable." },
      { type: "number", key: "valleys", label: "Valleys (flat)", unit: "ft", hint: "Inside corners where two roof planes meet. Cut-up roofs usually need 15% waste." },
      waste,
      { type: "toggle", key: "iceWater", label: "Add ice & water shield?" },
      { type: "toggle", key: "nails", label: "Add roofing nails?" },
      { type: "number", key: "pipeBoots", label: "Pipe boots (optional)", stepper: true },
      { type: "number", key: "vents", label: "Roof vents (optional)", stepper: true },
      { type: "number", key: "stepFlashingFt", label: "Wall to flash (optional)", unit: "ft", hint: "Where the roof runs up a wall, measured flat. Adds step flashing; 0 to skip." },
      { type: "number", key: "ridgeVentFt", label: "Ridge vent (optional)", unit: "ft", hint: "Length of ridge to vent. Usually the ridge minus about 1 ft at each end. 0 to skip." },
      { type: "toggle", key: "valleyMetal", label: "Add valley metal?", showIf: (r) => (parseFloat(String(r.valleys)) || 0) > 0 },
      { type: "number", key: "sealantTubes", label: "Sealant tubes (optional)", stepper: true, hint: "For flashing, exposed nail heads and ridge ends. 0 to skip." },
      { type: "number", key: "tearOffLayers", label: "Old layers to tear off (optional)", stepper: true, hint: "Adds tear-off and disposal per square for each layer. 0 for a new deck." },
      { type: "number", key: "deckingSheets", label: "Decking sheets to replace (optional)", stepper: true, hint: "Rotten or soft 4×8 sheets found at tear-off. Many roofers bid a few as an allowance." },
    ],
    describe: (i) => {
      const d = i as unknown as RoofingInput;
      const extra = Math.min(6, Math.max(1, Math.round(Number(d.sections) || 1))) - 1;
      return `Roofing ${d.length}×${d.width} ft footprint, ${d.pitch}/12 pitch${extra > 0 ? ` + ${extra} more section${extra === 1 ? "" : "s"}` : ""}`;
    },
  },
  tile: {
    advanced: ["extraArea", "subtract", "tileT", "wastePct", "backer"],
    id: "tile", title: "Tile & flooring", blurb: "Tile, thinset, grout, plank flooring",
    defaults: { ...TILE_DEFAULT_INPUT, ...Object.fromEntries([2, 3, 4, 5, 6].flatMap((i) => [[`a${i}l`, ""], [`a${i}w`, ""]])) },
    rules: TILE_RULES,
    compute: calcTile as CalcSpec["compute"],
    fields: [
      { type: "segmented", key: "material", label: "Material", options: [{ value: "tile", label: "Tile" }, { value: "plank", label: "Laminate / vinyl plank / wood" }] },
      { type: "number", key: "areas", label: "Areas", stepper: true, full: true, hint: "A floor, a shower wall, a backsplash: add one area for each rectangle. Walls are width × height." },
      { type: "number", key: "length", label: "Length", unit: "ft", step: 0.1 },
      { type: "number", key: "width", label: "Width", unit: "ft", step: 0.1 },
      ...[2, 3, 4, 5, 6].flatMap((i): Field[] => {
        const showIf = (r: RawInputs) => (parseFloat(String(r.areas)) || 1) >= i;
        return [
          { type: "number", key: `a${i}l`, label: `Area ${i} length`, unit: "ft", step: 0.1, showIf },
          { type: "number", key: `a${i}w`, label: `Area ${i} width`, unit: "ft", step: 0.1, showIf },
        ];
      }),
      { type: "number", key: "tileL", label: "Tile length", unit: "in", step: 0.25, showIf: isTile },
      { type: "number", key: "tileW", label: "Tile width", unit: "in", step: 0.25, showIf: isTile },
      { type: "select", key: "joint", label: "Grout joint", showIf: isTile, options: [{ value: 0.0625, label: '1/16"' }, { value: 0.125, label: '1/8"' }, { value: 0.1875, label: '3/16"' }, { value: 0.25, label: '1/4"' }, { value: 0.375, label: '3/8"' }] },
      { type: "segmented", key: "layout", label: "Layout", showIf: isTile, options: [{ value: "straight", label: "Straight" }, { value: "diagonal", label: "Diagonal" }, { value: "herringbone", label: "Herringbone" }] },
      { type: "select", key: "trowel", label: "Trowel notch", showIf: isTile, options: (["q14", "q14x38", "q12"] as const).map((t) => ({ value: t, label: TROWEL_LABEL[t] })) },
      { type: "number", key: "boxSqft", label: "Sq ft per box (optional)", unit: "sq ft", step: 0.01, full: true, hint: "From the box label. Rounds the order up to full boxes. Leave at 0 to buy by the sq ft." },
      { type: "toggle", key: "underlayment", label: "Add underlayment?", showIf: (r) => r.material === "plank" },
      { type: "number", key: "extraArea", label: "Extra area (optional)", unit: "sq ft", full: true, hint: "Closets, a niche or an odd shape the areas above don't cover." },
      { type: "number", key: "subtract", label: "Area to leave out (optional)", unit: "sq ft", full: true, hint: "A tub, island or cabinets that sit on the subfloor." },
      { type: "number", key: "tileT", label: "Tile thickness (grout depth)", unit: "in", step: 0.0625, full: true, showIf: isTile, hint: "Most porcelain floor tile is 3/8 in (0.375). Wall tile is often 1/4 in." },
      { type: "number", key: "wastePct", label: "Waste override", unit: "%", full: true, hint: "Leave at 0 to use the layout's figure from Rules of thumb (15% straight tile, 20% diagonal or herringbone, 10% plank)." },
      { type: "toggle", key: "backer", label: "Add cement backer board?", showIf: isTile },
    ],
    describe: (i) => {
      const d = i as unknown as TileInput;
      const areas = tileAreas(d);
      const size = areas.length > 1 ? `${areas.length} areas` : `${d.length}×${d.width} ft`;
      return d.material === "plank" ? `Plank flooring ${size}` : `Tile ${size}, ${d.tileL}×${d.tileW} in tile, ${d.layout}`;
    },
  },
};

/** Sources shown in Rules of thumb for the roofing pitch tables (not editable rules). */
export const ROOFING_TABLE_SOURCE = "Pitch and hip factors: IKO estimating guide";
