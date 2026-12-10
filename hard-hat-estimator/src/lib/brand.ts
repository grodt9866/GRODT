/**
 * Hard Hat Facts brand + money settings. One place to change handles, the
 * Amazon tag, video links, tool lists and Pro pricing — screens read from here.
 * Values match the "Gear We Use" link-in-bio page.
 */
import type { CalculatorId } from "./jobs";

/** Sub-folder the app is served from (e.g. "/GRODT" on GitHub Pages), or "". */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const BRAND = {
  name: "Hard Hat Facts",
  app: "Hard Hat Estimator",
  handle: "@hardhat9956",
  followLine: "Follow @hardhat9956 for a new construction fact every day",
  /** Public URL of the deployed app (set NEXT_PUBLIC_SITE_URL at build time). */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, ""),
  socials: {
    instagram: "https://www.instagram.com/hardhat9956",
    youtube: "https://www.youtube.com/channel/UC-nvwlbJP30HGVsPlQzY9wQ",
    tiktok: "https://www.tiktok.com/@hardhat258",
    /** Instagram DM link — used for Pro early access. */
    instagramDm: "https://ig.me/m/hardhat9956",
  },
  gearPage: "https://claude.ai/artifact/4A6zmP8kc2u6YBRHTwkkFh",
} as const;

/* ---------- Amazon Associates ---------- */

export const AMAZON_TAG = "hardhat0a-20";
export const AMAZON_DISCLOSURE = "As an Amazon Associate I earn from qualifying purchases.";

/** Same link style as the Gear page: an Amazon search with our tag. */
export function amazonSearchUrl(query: string, tag: string = AMAZON_TAG): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query.trim())}&tag=${encodeURIComponent(tag)}`;
}

export interface Tool {
  name: string;
  why: string;
  query: string;
}

/** "Tools for this job" per calculator. First items match the Gear page. */
export const TOOLS: Record<CalculatorId, Tool[]> = {
  drywall: [
    { name: "Drywall screw gun", why: "Sets screws at the right depth every time", query: "drywall screw gun" },
    { name: "Drywall T-square", why: "4 ft square for clean cuts", query: "drywall t square 48 inch" },
    { name: "Joint knife set", why: "6, 10 and 12 inch for taping", query: "drywall taping knife set" },
    { name: "Utility knife", why: "Score and snap", query: "utility knife retractable" },
    { name: "Drywall panel carrier", why: "Saves your back on full sheets", query: "drywall panel carrier" },
  ],
  paint: [
    { name: "Painter's tape", why: "Crisp lines on trim and ceilings", query: "painters tape" },
    { name: "Angled sash brush", why: "Cut in without tape once you get the hang of it", query: "angled sash paint brush 2.5 inch" },
    { name: "Roller frame + covers", why: "3/8 in nap for most walls", query: "paint roller frame 9 inch covers 3/8 nap" },
    { name: "Extension pole", why: "Ceilings without a ladder", query: "paint roller extension pole" },
    { name: "Canvas drop cloth", why: "Doesn't slide like plastic", query: "canvas drop cloth" },
  ],
  concrete: [
    { name: "Concrete groover", why: "Control joints by hand", query: "concrete groover tool" },
    { name: "Concrete float", why: "Smooth the surface", query: "concrete bull float" },
    { name: "Mixing tub + hoe", why: "For bagged mix", query: "concrete mixing tub mortar hoe" },
    { name: "Post hole digger", why: "Clean, straight holes", query: "post hole digger" },
    { name: "Post level", why: "Plumb both ways at once", query: "post level magnetic" },
  ],
  framing: [
    { name: "Framing hammer", why: "The classic", query: "framing hammer" },
    { name: "Circular saw", why: "The jobsite workhorse", query: "circular saw 7-1/4" },
    { name: "Speed square", why: "Square cuts, angles and rafter layout", query: "speed square 7 inch" },
    { name: "Chalk line", why: "Long straight lines on floors and sheets", query: "chalk line reel" },
    { name: "25 ft tape measure", why: "The everyday tape, with a solid hook", query: "25 ft tape measure" },
  ],
  roofing: [
    { name: "Roof safety harness kit", why: "Tie off before you start", query: "roofing safety harness kit" },
    { name: "Ladder stabilizer", why: "Keeps the top off the gutter", query: "ladder stabilizer standoff" },
    { name: "Hook blade utility knife", why: "Cuts shingles cleanly", query: "utility knife hook blades roofing" },
    { name: "Chalk line", why: "Keep shingle courses straight", query: "chalk line reel" },
    { name: "Roof snow rake", why: "Clear the edge from the ground", query: "roof snow rake" },
  ],
  tile: [
    { name: "Square-notch trowel set", why: "Match the notch to the tile size", query: "square notch tile trowel set" },
    { name: "Tile leveling system", why: "Keeps big tile edges flush", query: "tile leveling system clips wedges" },
    { name: "Manual tile cutter", why: "Clean straight cuts, no dust", query: "manual tile cutter 24 inch" },
    { name: "Grout float and sponge", why: "Pack joints and clean up", query: "grout float sponge kit" },
    { name: "Knee pads", why: "You'll be on the floor all day", query: "gel knee pads construction" },
  ],
};

/* ---------- Videos (cross-promotion) ---------- */

export interface VideoLink { title: string; url: string }

/** Related videos per calculator; falls back to the channel. Add links as videos go live. */
export const VIDEOS: Record<CalculatorId, VideoLink[]> = {
  drywall: [
    { title: "How many sheets of drywall for a room", url: "https://www.youtube.com/watch?v=CGSxgSdM1JQ" },
    { title: "How to hang and finish drywall, studs to paint", url: "https://www.youtube.com/watch?v=36klM1lzsPE" },
  ],
  paint: [{ title: "How to cut a straight paint line", url: "https://www.youtube.com/shorts/Awr2CMk8tNM" }],
  concrete: [],
  framing: [],
  roofing: [],
  tile: [],
};

/* ---------- Pro (no payments yet) ---------- */

export const PRO = {
  /** Shown on the Pro page. Change freely. */
  monthly: 9.99,
  yearly: 99,
  /** Founder price, kept for life by anyone who joins before paid plans start (waitlist or "PRO" DM). */
  founderMonthly: 6.99,
  founderYearly: 49,
  /** Set to a Stripe Payment Link / Gumroad URL when payments are set up. Empty = early-access via Instagram DM. */
  checkoutUrl: "",
  /** While true, every feature is unlocked ("Free during launch"). */
  freeDuringLaunch: true,
};

/* ---------- Local pros directory ---------- */

export const DIRECTORY = {
  /** Google Sheet "Directory" tab → File → Share → Publish to web → CSV link. Empty = directory not open yet. */
  csvUrl: process.env.NEXT_PUBLIC_DIRECTORY_CSV_URL ||
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vRK-0Og2H2Wc-CD8FapSnsEgLTYTAr5hGmfnPIXOpkluiHtMWuy1RtClBfAYtSBcSle33MlkOwCwyeh/pub?gid=79645616&single=true&output=csv",
  /** The Google Form contractors fill in to get listed. Empty = "DM LIST ME on Instagram". */
  applyUrl: process.env.NEXT_PUBLIC_DIRECTORY_APPLY_URL ||
    "https://docs.google.com/forms/d/e/1FAIpQLSegA0o6iTLIrMmDrJ6FFUXlutNlycxJsa3OltXskqx0zYCv-A/viewform",
};
