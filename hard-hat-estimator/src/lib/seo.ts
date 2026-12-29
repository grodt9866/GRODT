import type { Metadata } from "next";

/**
 * Full metadata for one page. Next replaces (not merges) openGraph/twitter set by a page,
 * so every page gets the complete set here. Paths are relative to metadataBase (the site URL).
 */
export function pageMeta(path: string, title: string, description: string, opts: { noindex?: boolean; shortTitle?: string } = {}): Metadata {
  const ogTitle = opts.shortTitle ?? title.replace(/ \| Hard Hat Estimator$/, "");
  const image = { url: "og.png", width: 1200, height: 630, alt: "Hard Hat Estimator by Hard Hat Facts" };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: ogTitle, description, url: path, siteName: "Hard Hat Facts", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: ["og.png"] },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
