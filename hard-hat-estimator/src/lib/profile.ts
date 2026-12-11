"use client";
/**
 * Who is using the app and where: picked on first launch, changeable from the
 * home screen. Kept on this device only (no accounts yet). Picking a profile
 * also sets the starting choices on the leads, pros and bids screens.
 */
import { stateFromArea } from "./bids";
import { readJSON, useStored, writeJSON } from "./storage";

export type Role = "owner" | "gc" | "sub";

export interface Profile {
  /** null when the person skipped setup. */
  role: Role | null;
  /** "Denver, CO" as typed or picked. Empty when skipped. */
  city: string;
  /** Id of the city in the open jobs (permit leads) list, when it has one. */
  leadsCity?: string;
  /** When setup was finished or skipped (ISO). */
  at: string;
}

export const PROFILE_KEY = "profile";

export const ROLES: { id: Role; title: string; blurb: string }[] = [
  { id: "owner", title: "I have a job to bid out", blurb: "Homeowner or property owner. Price out your project, send it out for bids and hire a pro." },
  { id: "gc", title: "General contractor", blurb: "Find jobs that still need a builder, bid them fast and line up subs." },
  { id: "sub", title: "Subcontractor", blurb: "See who just pulled permits in town, find GCs to work under and bid your trade." },
];

export const roleTitle = (r: Role | null) => (r === "owner" ? "Job owner" : r === "gc" ? "General contractor" : r === "sub" ? "Subcontractor" : "Not set");

/** The minimum a city in the open jobs list needs for setup: its name, state and lead counts. */
export interface LeadsCity { name: string; state: string; jobs: number; open: number; permitted: number }

/** "New York City" → "New York, NY" so it reads like an address. */
export const cityLabel = (c: { name: string; state: string }) => `${c.name === "New York City" ? "New York" : c.name}, ${c.state}`;

/** Match a typed "City, ST" to a city in the open jobs list. */
export function leadsCityFor(index: Record<string, LeadsCity>, where: string): string | undefined {
  const [c, st] = where.toLowerCase().split(",").map((s) => s.trim());
  if (!c || /^\d/.test(c)) return;
  const bare = (n: string) => n.toLowerCase().replace(/ city$/, "");
  return Object.keys(index).find((id) => {
    const n = bare(index[id].name);
    return index[id].jobs > 0 && n === bare(c) && (!st || st.length !== 2 || index[id].state.toLowerCase() === st);
  });
}

/**
 * The starting choices a profile sets on other screens, by storage key.
 * Pure so it can be tested; `leads` is the open jobs index when it loaded.
 */
export function profileDefaults(p: Profile, leads?: Record<string, LeadsCity> | null): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (p.city) {
    out["pros-where"] = p.city;
    const st = stateFromArea(p.city);
    if (st) out["bids-state"] = st;
  }
  const lc = p.leadsCity && (!leads || leads[p.leadsCity]) ? p.leadsCity : undefined;
  if (lc) {
    out["leads-city"] = lc;
    if (!leads || leads[lc].permitted > 0) out["pros-permit-city"] = lc;
  }
  const c = lc && leads ? leads[lc] : undefined;
  if (p.role === "owner") {
    out["pros-mode"] = "hire";
  } else if (p.role === "gc") {
    out["pros-mode"] = "network";
    // A GC wants jobs with no builder yet; fall back to fresh permits where the city only lists those.
    out["leads-kind"] = c && !c.open ? "permitted" : "open";
    out["leads-min"] = 50000;
  } else if (p.role === "sub") {
    out["pros-mode"] = "network";
    // A sub wants the GCs who just won work; fall back to open jobs where the city has no issued permits.
    out["leads-kind"] = c && !c.permitted ? "open" : "permitted";
    out["leads-min"] = 25000;
  }
  return out;
}

/** Save the profile and set the other screens' starting choices to match. */
export function applyProfile(p: Profile, leads?: Record<string, LeadsCity> | null): void {
  for (const [k, v] of Object.entries(profileDefaults(p, leads))) writeJSON(k, v);
  writeJSON(PROFILE_KEY, p);
}

export const readProfile = () => readJSON<Profile | null>(PROFILE_KEY, null);

export function useProfile() {
  const [profile, , loaded] = useStored<Profile | null>(PROFILE_KEY, null);
  return { profile, loaded };
}

export function isProfile(v: unknown): v is Profile {
  if (!v || typeof v !== "object") return false;
  const p = v as Record<string, unknown>;
  return (p.role === null || p.role === "owner" || p.role === "gc" || p.role === "sub")
    && typeof p.city === "string" && p.city.length < 100
    && (p.leadsCity === undefined || (typeof p.leadsCity === "string" && /^[a-z0-9-]{1,40}$/.test(p.leadsCity)))
    && typeof p.at === "string" && p.at.length < 40;
}

/* ---------- What the app shows first ---------- */

export type HomeBlock = "start" | "recent" | "calcs" | "leads" | "bids" | "pros" | "prices" | "extras";

/** Order of the home screen's blocks for each role. "start" is the role's own first step. */
export function homeOrder(role: Role | null | undefined): HomeBlock[] {
  switch (role) {
    case "owner": return ["start", "recent", "calcs", "pros", "bids", "prices", "extras", "leads"];
    case "gc": return ["start", "recent", "leads", "calcs", "bids", "pros", "prices", "extras"];
    case "sub": return ["start", "recent", "leads", "pros", "calcs", "bids", "prices", "extras"];
    default: return ["recent", "calcs", "leads", "bids", "pros", "prices", "extras"];
  }
}

export type TabId = "estimate" | "jobs" | "bids" | "pros" | "prices" | "leads";

/** The five bottom tabs for each role. Everything else stays one tap away on the home screen. */
export function tabsFor(role: Role | null | undefined): TabId[] {
  switch (role) {
    case "owner": return ["estimate", "jobs", "pros", "bids", "prices"];
    case "gc": return ["estimate", "leads", "jobs", "bids", "pros"];
    case "sub": return ["estimate", "leads", "pros", "jobs", "bids"];
    default: return ["estimate", "jobs", "bids", "pros", "prices"];
  }
}
