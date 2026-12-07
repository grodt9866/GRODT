import type { CalculatorId } from "@/lib/jobs";

export interface Faq { q: string; a: string }

/**
 * Plain-language "how it works" for each calculator page. Numbers here match the default
 * rules of thumb in src/lib/calc (each one can be changed under Rules of thumb on the page).
 */
export const FAQ: Record<CalculatorId, { intro: string; items: Faq[] }> = {
  drywall: {
    intro: "Enter the room's length, width and wall height. The calculator works out the wall and ceiling area, adds your waste allowance, and tells you how many sheets, buckets of joint compound, rolls of tape and pounds of screws to buy.",
    items: [
      { q: "How many sheets of drywall do I need?", a: "Total area to cover (walls, plus the ceiling if you're hanging it) times 1 + waste, divided by the sheet size: 32 sq ft for 4×8, 40 for 4×10, 48 for 4×12. A 14×12 room with 8 ft walls and a ceiling is 584 sq ft, which comes to 21 sheets of 4×8 at 10% waste." },
      { q: "How much joint compound and tape?", a: "About 138 lb of compound and 370 ft of tape per 1,000 sq ft of board, from USG's finishing guide. The calculator rounds up to whole buckets and rolls." },
      { q: "Should I subtract doors and windows?", a: "Only big openings like a garage door or a slider. Small doors and windows usually aren't subtracted, because their cutoffs are rarely big enough to reuse." },
      { q: "4×8 or 4×12 sheets?", a: "4×12 sheets mean fewer seams to tape on long walls and ceilings, but they're heavy for one person. 4×8 sheets are easier to carry and fit in most vehicles." },
    ],
  },
  paint: {
    intro: "Enter the room size, the number of doors and windows, and how many coats. The calculator finds the paintable area and tells you how many gallons of paint and primer to buy.",
    items: [
      { q: "How many gallons of paint do I need?", a: "Wall area minus doors (about 21 sq ft each) and windows (about 15 sq ft each), times the number of coats, divided by coverage. Most paint covers about 350 sq ft per gallon; check your can." },
      { q: "How much primer?", a: "One coat at about 300 sq ft per gallon. Prime new drywall, patches and big color changes." },
      { q: "One coat or two?", a: "Two coats is the norm for an even finish, especially over a different color. One coat can work for a refresh in the same color." },
    ],
  },
  concrete: {
    intro: "Enter the slab's length, width and thickness, plus any post holes. The calculator gives the volume in cubic feet and yards, the number of bags, or the ready-mix to order.",
    items: [
      { q: "How do I work out cubic yards of concrete?", a: "Length × width × thickness in feet gives cubic feet; divide by 27 for cubic yards. A 10×10 ft slab 4 in thick is about 33.3 cu ft, or 1.23 cu yd before waste." },
      { q: "How many bags of concrete do I need?", a: "An 80 lb bag makes about 0.6 cu ft and a 60 lb bag about 0.45 cu ft. Divide the total volume (with waste) by the bag yield and round up." },
      { q: "Bags or ready-mix?", a: "Bags make sense for small pours and post holes. For about a yard or more, ready-mix is usually easier; it's ordered in quarter-yard steps, and many suppliers charge a short-load fee under a minimum." },
    ],
  },
  framing: {
    intro: "Enter the total wall length, the number of walls, stud spacing and the corners, T-intersections and openings. The calculator counts studs and plate boards.",
    items: [
      { q: "How many studs do I need?", a: "Each wall gets one stud every 16 in (or your spacing) plus an end stud, then extras: 2 per outside corner, 2 per T-intersection and 4 per door or window opening for kings, jacks and cripples. Waste is added on top." },
      { q: "How many plates?", a: "Usually three per wall: one bottom plate and a doubled top plate. Total plate length is divided by the board length you buy, then rounded up." },
      { q: "Does this include headers and sheathing?", a: "No. It covers studs and plates. Size headers to your span and local code." },
    ],
  },
  roofing: {
    intro: "Enter the roof's footprint (including overhang), its pitch and the edge lengths. The calculator converts the flat footprint to roof area and tells you how many bundles of shingles, starter, ridge cap, underlayment and drip edge to buy.",
    items: [
      { q: "How many bundles of shingles do I need?", a: "Footprint area times the pitch factor (1.118 for a 6/12 roof) gives roof area. Divide by 100 for squares, add waste, and use 3 bundles per square for standard architectural shingles." },
      { q: "How much waste should I add?", a: "About 10% for a simple gable. Hips and valleys mean more cuts, so 15% is common on cut-up roofs." },
      { q: "What's a low-slope roof?", a: "Under 4/12, most shingle makers call for two layers of underlayment, and below 2/12 shingles aren't allowed: use a membrane roof instead." },
    ],
  },
};
