/**
 * Hard Hat Facts brand + money settings. One place to change handles, the
 * video links, tool lists and Pro pricing — screens read from here.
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
} as const;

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
