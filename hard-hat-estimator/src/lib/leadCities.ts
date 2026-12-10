/**
 * Cities in the Open jobs picker: only cities whose open data publishes permit
 * applications that are filed but not yet issued, with a dollar value. Each one
 * is fetched daily by scripts/fetch-leads.mjs (keep the ids in step).
 * Checked and left out for now: Austin and Chicago publish issued permits only.
 */
export interface LeadCity {
  id: string;
  name: string;
  state: string;
  /** What the city's area filter is called, or null when the data has no areas. */
  regionLabel: string | null;
  /** New York also publishes facade inspections, which give the "Unsafe facades" list. */
  unsafeFacades?: boolean;
  /** Where the city record links go, for the "City record" button. */
  recordLabel: string;
}

export const LEAD_CITIES: LeadCity[] = [
  { id: "nyc", name: "New York City", state: "NY", regionLabel: "Borough", unsafeFacades: true, recordLabel: "City record" },
  { id: "la", name: "Los Angeles", state: "CA", regionLabel: "Area", recordLabel: "City record" },
  { id: "sf", name: "San Francisco", state: "CA", regionLabel: "Neighborhood", recordLabel: "City record" },
  { id: "seattle", name: "Seattle", state: "WA", regionLabel: null, recordLabel: "City record" },
];

export const leadCity = (id: string) => LEAD_CITIES.find((c) => c.id === id) ?? LEAD_CITIES[0];
