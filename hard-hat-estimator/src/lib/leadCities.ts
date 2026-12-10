/**
 * Cities in the Open jobs picker: only cities whose open data publishes permit
 * applications that are filed but not yet issued, with a dollar value. Each one
 * is fetched daily by scripts/fetch-leads.mjs (keep the ids in step).
 * Chicago and Austin publish issued permits only (checked Dec 2026), so their leads are
 * "just permitted": the general contractor is named, and subs pitch their trade to the GC.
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
  /** "filed": applications with no permit yet (no contractor hired). "issued": just permitted, GC named. */
  kind: "filed" | "issued";
}

export const LEAD_CITIES: LeadCity[] = [
  { id: "nyc", name: "New York City", state: "NY", regionLabel: "Borough", unsafeFacades: true, recordLabel: "City record", kind: "filed" },
  { id: "la", name: "Los Angeles", state: "CA", regionLabel: "Area", recordLabel: "City record", kind: "filed" },
  { id: "sf", name: "San Francisco", state: "CA", regionLabel: "Neighborhood", recordLabel: "City record", kind: "filed" },
  { id: "seattle", name: "Seattle", state: "WA", regionLabel: null, recordLabel: "City record", kind: "filed" },
  { id: "moco", name: "Montgomery County", state: "MD", regionLabel: "Town", recordLabel: "County record", kind: "filed" },
  { id: "chicago", name: "Chicago", state: "IL", regionLabel: "Ward", recordLabel: "City record", kind: "issued" },
  { id: "austin", name: "Austin", state: "TX", regionLabel: "District", recordLabel: "City record", kind: "issued" },
];

export const leadCity = (id: string) => LEAD_CITIES.find((c) => c.id === id) ?? LEAD_CITIES[0];
