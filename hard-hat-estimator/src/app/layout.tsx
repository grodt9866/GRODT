import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorker from "@/components/ServiceWorker";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DESC = "Free material lists, costs and bids for drywall, paint, concrete, framing and roofing. From Hard Hat Facts (@hardhat9956).";

export const metadata: Metadata = {
  ...(SITE ? { metadataBase: new URL(SITE + "/") } : {}),
  title: "Hard Hat Estimator · Hard Hat Facts",
  description: DESC,
  openGraph: {
    title: "Hard Hat Estimator", description: DESC, siteName: "Hard Hat Facts", type: "website",
    images: [{ url: SITE ? "og.png" : `${BASE}/og.png`, width: 1200, height: 630, alt: "Hard Hat Estimator by Hard Hat Facts" }],
  },
  twitter: { card: "summary_large_image", title: "Hard Hat Estimator", description: DESC, images: [SITE ? "og.png" : `${BASE}/og.png`] },
  manifest: `${BASE}/manifest.webmanifest`,
  applicationName: "Hard Hat Estimator",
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <div className="mx-auto flex min-h-dvh max-w-xl flex-col pb-[env(safe-area-inset-bottom)]">{children}</div>
        <ServiceWorker />
      </body>
    </html>
  );
}
