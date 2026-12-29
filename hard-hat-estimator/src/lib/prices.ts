import type { PriceBook } from "./calc/pricing";

export interface PriceItem {
  key: string;
  group: string;
  name: string;
  unit: string;
  /** EXAMPLE price only — users must enter their supplier's. */
  example: number;
  /** Items that are sizes or grades of one product share a product name and show as one row with a picker. */
  product?: string;
  /** This item's size or grade, e.g. "4×8" or "80 lb". */
  option?: string;
  /** What the picker is called: Size, Grade, Strength. */
  optionLabel?: string;
}

export const PRICE_ITEMS: PriceItem[] = [
  { key: "drywall_sheet_4x8", group: "Drywall", name: "Drywall sheet 4×8", unit: "sheet", example: 16, product: 'Drywall sheet, 1/2" regular', option: "4×8", optionLabel: "Size" },
  { key: "drywall_sheet_4x10", group: "Drywall", name: "Drywall sheet 4×10", unit: "sheet", example: 20, product: 'Drywall sheet, 1/2" regular', option: "4×10", optionLabel: "Size" },
  { key: "drywall_sheet_4x12", group: "Drywall", name: "Drywall sheet 4×12", unit: "sheet", example: 24, product: 'Drywall sheet, 1/2" regular', option: "4×12", optionLabel: "Size" },
  { key: "drywall_sheet_4x8_typeX", group: "Drywall", name: 'Drywall sheet 4×8, 5/8" Type X', unit: "sheet", example: 19, product: 'Drywall sheet, 5/8" Type X', option: "4×8", optionLabel: "Size" },
  { key: "drywall_sheet_4x10_typeX", group: "Drywall", name: 'Drywall sheet 4×10, 5/8" Type X', unit: "sheet", example: 24, product: 'Drywall sheet, 5/8" Type X', option: "4×10", optionLabel: "Size" },
  { key: "drywall_sheet_4x12_typeX", group: "Drywall", name: 'Drywall sheet 4×12, 5/8" Type X', unit: "sheet", example: 29, product: 'Drywall sheet, 5/8" Type X', option: "4×12", optionLabel: "Size" },
  { key: "drywall_sheet_4x8_mr", group: "Drywall", name: "Drywall sheet 4×8, moisture-resistant", unit: "sheet", example: 20, product: "Drywall sheet, moisture-resistant", option: "4×8", optionLabel: "Size" },
  { key: "drywall_sheet_4x10_mr", group: "Drywall", name: "Drywall sheet 4×10, moisture-resistant", unit: "sheet", example: 25, product: "Drywall sheet, moisture-resistant", option: "4×10", optionLabel: "Size" },
  { key: "drywall_sheet_4x12_mr", group: "Drywall", name: "Drywall sheet 4×12, moisture-resistant", unit: "sheet", example: 30, product: "Drywall sheet, moisture-resistant", option: "4×12", optionLabel: "Size" },
  { key: "drywall_mud_bucket", group: "Drywall", name: "Joint compound", unit: "bucket", example: 22 },
  { key: "drywall_tape_roll", group: "Drywall", name: "Joint tape", unit: "roll", example: 6 },
  { key: "drywall_screws_lb", group: "Drywall", name: "Drywall screws", unit: "lb", example: 9 },
  { key: "drywall_corner_bead", group: "Drywall", name: "Corner bead (8 ft)", unit: "stick", example: 4 },
  { key: "paint_wall_gal", group: "Paint", name: "Wall paint", unit: "gallon", example: 38, product: "Wall paint", option: "Standard", optionLabel: "Grade" },
  { key: "paint_ceiling_gal", group: "Paint", name: "Ceiling paint", unit: "gallon", example: 32 },
  { key: "paint_wall_gal_contractor", group: "Paint", name: "Wall paint, contractor grade", unit: "gallon", example: 26, product: "Wall paint", option: "Contractor grade", optionLabel: "Grade" },
  { key: "paint_wall_gal_premium", group: "Paint", name: "Wall paint, premium", unit: "gallon", example: 62, product: "Wall paint", option: "Premium", optionLabel: "Grade" },
  { key: "paint_primer_gal", group: "Paint", name: "Primer", unit: "gallon", example: 28 },
  { key: "concrete_bag_80", group: "Concrete", name: "Concrete mix 80 lb", unit: "bag", example: 6.5, product: "Concrete mix bag", option: "80 lb", optionLabel: "Size" },
  { key: "concrete_bag_60", group: "Concrete", name: "Concrete mix 60 lb", unit: "bag", example: 5.25, product: "Concrete mix bag", option: "60 lb", optionLabel: "Size" },
  { key: "concrete_readymix_yd", group: "Concrete", name: "Ready-mix concrete", unit: "cubic yard", example: 175, product: "Ready-mix concrete", option: "Standard", optionLabel: "Strength" },
  { key: "concrete_readymix_yd_5000", group: "Concrete", name: "Ready-mix concrete, 5,000 psi", unit: "cubic yard", example: 195, product: "Ready-mix concrete", option: "5,000 psi", optionLabel: "Strength" },
  { key: "framing_stud", group: "Framing", name: "Stud", unit: "stud", example: 4.5, product: "Wall stud", option: "Wood", optionLabel: "Material" },
  { key: "framing_plate_board", group: "Framing", name: "Plate board", unit: "board", example: 12 },
  { key: "framing_steel_stud", group: "Framing", name: "Steel stud", unit: "stud", example: 7.5, product: "Wall stud", option: "Steel", optionLabel: "Material" },
  { key: "framing_steel_track", group: "Framing", name: "Steel track", unit: "piece", example: 11 },
  { key: "roof_shingle_bundle", group: "Roofing", name: "Shingles", unit: "bundle", example: 38, product: "Shingles", option: "Architectural", optionLabel: "Grade" },
  { key: "roof_shingle_bundle_3tab", group: "Roofing", name: "Shingles, 3-tab", unit: "bundle", example: 32, product: "Shingles", option: "3-tab", optionLabel: "Grade" },
  { key: "roof_shingle_bundle_designer", group: "Roofing", name: "Shingles, designer", unit: "bundle", example: 78, product: "Shingles", option: "Designer", optionLabel: "Grade" },
  { key: "roof_starter_bundle", group: "Roofing", name: "Starter strip", unit: "bundle", example: 55 },
  { key: "roof_ridge_bundle", group: "Roofing", name: "Ridge cap", unit: "bundle", example: 65 },
  { key: "roof_underlayment_roll", group: "Roofing", name: "Underlayment", unit: "roll", example: 95 },
  { key: "roof_drip_edge_piece", group: "Roofing", name: "Drip edge 10 ft", unit: "piece", example: 9 },
  { key: "roof_ice_water_roll", group: "Roofing", name: "Ice & water shield", unit: "roll", example: 120 },
  { key: "roof_nails_lb", group: "Roofing", name: "Roofing nails", unit: "lb", example: 3 },
  { key: "roof_pipe_boot", group: "Roofing", name: "Pipe boot", unit: "ea", example: 12 },
  { key: "roof_vent", group: "Roofing", name: "Roof vent", unit: "ea", example: 25 },
  { key: "roof_sealant_tube", group: "Roofing", name: "Roof sealant, 10 oz tube", unit: "tube", example: 8 },
  { key: "roof_ridge_vent", group: "Roofing", name: "Ridge vent, 4 ft piece", unit: "piece", example: 14 },
  { key: "roof_valley_metal", group: "Roofing", name: "Valley metal, 10 ft piece", unit: "piece", example: 22 },
  { key: "roof_tearoff_square", group: "Roofing", name: "Tear-off and disposal, per square per layer", unit: "square", example: 60 },
  { key: "roof_decking_sheet", group: "Roofing", name: "Roof decking sheet 4×8 (7/16 OSB)", unit: "sheet", example: 18 },
  { key: "roof_step_flashing", group: "Roofing", name: "Step flashing piece", unit: "piece", example: 0.6 },
];

export const EXAMPLE_PRICES: PriceBook = Object.fromEntries(PRICE_ITEMS.map((p) => [p.key, p.example]));

/** A row on the Prices screen: one product, with its sizes or grades. */
export interface PriceProduct { group: string; name: string; optionLabel?: string; items: PriceItem[] }

/** Your own material or size, kept on this device. Usable in a job's "Other materials". */
export interface MyItem { id: string; group: string; product: string; size: string; unit: string; price: number }

export const PRICE_GROUPS = [...new Set(PRICE_ITEMS.map((p) => p.group))];

export function priceProducts(items: PriceItem[] = PRICE_ITEMS): PriceProduct[] {
  const out: PriceProduct[] = [];
  const byName = new Map<string, PriceProduct>();
  for (const it of items) {
    const name = it.product ?? it.name;
    const id = `${it.group}|${name}`;
    let p = byName.get(id);
    if (!p) { p = { group: it.group, name, optionLabel: it.optionLabel, items: [] }; byName.set(id, p); out.push(p); }
    p.items.push(it);
  }
  return out;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[×x*]/g, "x").replace(/["”]/g, "in").replace(/[^a-z0-9.]+/g, " ").trim();

/** Every word of the search must appear in the product, size, unit or category. */
export function matchesSearch(q: string, ...fields: (string | undefined)[]): boolean {
  const words = norm(q).split(" ").filter(Boolean);
  if (!words.length) return true;
  const hay = norm(fields.filter(Boolean).join(" "));
  return words.every((w) => hay.includes(w));
}

export function cleanMyItem(x: Partial<MyItem>): MyItem | null {
  const product = String(x.product ?? "").trim().slice(0, 80), size = String(x.size ?? "").trim().slice(0, 40);
  const unit = String(x.unit ?? "").trim().slice(0, 20) || "ea";
  const price = Number(x.price);
  if (!product || !(Number.isFinite(price) && price >= 0)) return null;
  return { id: x.id || Math.random().toString(36).slice(2, 10), group: String(x.group ?? "Other").slice(0, 40) || "Other", product, size, unit, price: Math.min(Math.round(price * 100) / 100, 1e6) };
}

export const myItemName = (m: MyItem) => (m.size ? `${m.product}, ${m.size}` : m.product);
