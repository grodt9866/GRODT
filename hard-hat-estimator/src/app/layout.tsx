import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorker from "@/components/ServiceWorker";
import { BRAND } from "@/lib/brand";
import { ANALYTICS } from "@/lib/signup";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DESC = "Free material lists, costs and bids for drywall, paint, concrete, framing and roofing. From Hard Hat Facts (@hardhat9956).";

export const metadata: Metadata = {
  ...(SITE ? { metadataBase: new URL(SITE + "/") } : {}),
  title: "Free Construction Material Calculator & Bid Builder | Hard Hat Estimator",
  ...(SITE ? { alternates: { canonical: SITE + "/" } } : {}),
  referrer: "strict-origin-when-cross-origin",
  description: DESC,
  openGraph: {
    title: "Free Construction Material Calculator & Bid Builder", description: DESC, siteName: "Hard Hat Facts", type: "website",
    ...(SITE ? { url: SITE + "/" } : {}),
    images: [{ url: SITE ? "og.png" : `${BASE}/og.png`, width: 1200, height: 630, alt: "Hard Hat Estimator by Hard Hat Facts" }],
  },
  twitter: { card: "summary_large_image", title: "Hard Hat Estimator", description: DESC, images: [SITE ? "og.png" : `${BASE}/og.png`] },
  manifest: `${BASE}/manifest.webmanifest`,
  applicationName: "Hard Hat Estimator",
  // Google Search Console ownership check (HTML-tag method).
  ...(ANALYTICS.googleVerification ? { verification: { google: ANALYTICS.googleVerification } } : {}),
  appleWebApp: { capable: true, title: "Hard Hat", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: `${BASE}/icons/favicon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${BASE}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: `${BASE}/icons/apple-touch-icon.png`, sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5B700" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0E" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Static, build-time JSON (no user data): tells search engines this is a free web app by Hard Hat Facts.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: BRAND.name, url: SITE ? SITE + "/" : undefined, sameAs: [BRAND.socials.instagram, BRAND.socials.tiktok, BRAND.socials.youtube] },
    { "@type": "WebApplication", name: "Hard Hat Estimator", url: SITE ? SITE + "/" : undefined, applicationCategory: "BusinessApplication", operatingSystem: "Any",
      description: DESC, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@type": "Organization", name: BRAND.name } },
  ],
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only z-[100] rounded-lg bg-hat px-4 py-3 font-semibold text-black focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
        <div id="app" className="mx-auto flex min-h-dvh max-w-xl flex-col pb-[env(safe-area-inset-bottom)]">{children}</div>
        <ServiceWorker />
        {/* Cloudflare Web Analytics: cookieless page counts, no personal data. */}
        {ANALYTICS.cloudflareToken && (
          <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: ANALYTICS.cloudflareToken })} />
        )}
      </body>
    </html>
  );
}
