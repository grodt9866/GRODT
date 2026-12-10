import type { MetadataRoute } from "next";
import { STATE_BOARDS } from "@/lib/stateBoards";
import { stateSlug } from "@/lib/stateSlug";

export const dynamic = "force-static";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const PAGES = ["", "drywall/", "paint/", "concrete/", "framing/", "roofing/", "tile/", "bids/", "pros/", "leads/", "pro/", "privacy/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({ url: `${SITE}/${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...STATE_BOARDS.map((b) => ({ url: `${SITE}/bids/${stateSlug(b)}/`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
