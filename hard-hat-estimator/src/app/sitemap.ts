import type { MetadataRoute } from "next";

export const dynamic = "force-static";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const PAGES = ["", "drywall/", "paint/", "concrete/", "framing/", "roofing/", "bids/", "pros/", "pro/", "privacy/"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${SITE}/${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.8 }));
}
