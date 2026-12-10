import type { PriceBook } from "./calc/pricing";

export interface PriceItem {
  key: string;
  group: string;
  name: string;
  unit: string;
  /** EXAMPLE price only — users must enter their supplier's. */
  example: number;
}

export const PRICE_ITEMS: PriceItem[] = [
  { key: "drywall_sheet_4x8", group: "Drywall", name: "Drywall sheet 4×8", unit: "sheet", example: 16 },
  { key: "drywall_sheet_4x10", group: "Drywall", name: "Drywall sheet 4×10", unit: "sheet", example: 20 },
  { key: "drywall_sheet_4x12", group: "Drywall", name: "Drywall sheet 4×12", unit: "sheet", example: 24 },
  { key: "drywall_sheet_4x8_typeX", group: "Drywall", name: 'Drywall sheet 4×8, 5/8" Type X', unit: "sheet", example: 19 },
  { key: "drywall_sheet_4x10_typeX", group: "Drywall", name: 'Drywall sheet 4×10, 5/8" Type X', unit: "sheet", example: 24 },
  { key: "drywall_sheet_4x12_typeX", group: "Drywall", name: 'Drywall sheet 4×12, 5/8" Type X', unit: "sheet", example: 29 },
  { key: "drywall_sheet_4x8_mr", group: "Drywall", name: "Drywall sheet 4×8, moisture-resistant", unit: "sheet", example: 20 },
  { key: "drywall_sheet_4x10_mr", group: "Drywall", name: "Drywall sheet 4×10, moisture-resistant", unit: "sheet", example: 25 },
  { key: "drywall_sheet_4x12_mr", group: "Drywall", name: "Drywall sheet 4×12, moisture-resistant", unit: "sheet", example: 30 },
  { key: "drywall_mud_bucket", group: "Drywall", name: "Joint compound", unit: "bucket", example: 22 },
  { key: "drywall_tape_roll", group: "Drywall", name: "Joint tape", unit: "roll", example: 6 },
  { key: "drywall_screws_lb", group: "Drywall", name: "Drywall screws", unit: "lb", example: 9 },
  { key: "drywall_skim_pail", group: "Drywall", name: "Level 5 skim coat (primer-surfacer), 5 gal", unit: "pail", example: 75 },
  { key: "drywall_corner_bead", group: "Drywall", name: "Corner bead (8 ft)", unit: "stick", example: 4 },
  { key: "paint_wall_gal", group: "Paint", name: "Wall paint", unit: "gallon", example: 38 },
  { key: "paint_ceiling_gal", group: "Paint", name: "Ceiling paint", unit: "gallon", example: 32 },
  { key: "paint_primer_gal", group: "Paint", name: "Primer", unit: "gallon", example: 28 },
  { key: "concrete_bag_80", group: "Concrete", name: "Concrete mix 80 lb", unit: "bag", example: 6.5 },
  { key: "concrete_bag_60", group: "Concrete", name: "Concrete mix 60 lb", unit: "bag", example: 5.25 },
  { key: "concrete_readymix_yd", group: "Concrete", name: "Ready-mix concrete", unit: "cubic yard", example: 175 },
  { key: "framing_stud", group: "Framing", name: "Stud", unit: "stud", example: 4.5 },
  { key: "framing_plate_board", group: "Framing", name: "Plate board", unit: "board", example: 12 },
  { key: "roof_shingle_bundle", group: "Roofing", name: "Shingles", unit: "bundle", example: 38 },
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
  { key: "tile_sqft", group: "Tile & flooring", name: "Tile", unit: "sq ft", example: 3.5 },
  { key: "tile_thinset_bag", group: "Tile & flooring", name: "Thinset mortar, 50 lb", unit: "bag", example: 22 },
  { key: "tile_grout_sanded", group: "Tile & flooring", name: "Sanded grout, 25 lb", unit: "bag", example: 22 },
  { key: "tile_grout_unsanded", group: "Tile & flooring", name: "Unsanded grout, 10 lb", unit: "bag", example: 17 },
  { key: "tile_backer_sheet", group: "Tile & flooring", name: "Cement backer board 3×5", unit: "sheet", example: 14 },
  { key: "floor_plank_sqft", group: "Tile & flooring", name: "Plank flooring (laminate, vinyl, wood)", unit: "sq ft", example: 3 },
  { key: "floor_underlayment_roll", group: "Tile & flooring", name: "Flooring underlayment, 100 sq ft", unit: "roll", example: 30 },
];

export const EXAMPLE_PRICES: PriceBook = Object.fromEntries(PRICE_ITEMS.map((p) => [p.key, p.example]));
