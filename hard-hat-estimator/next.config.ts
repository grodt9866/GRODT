import type { NextConfig } from "next";

/**
 * Static export: the whole app is plain files in out/ that can be hosted on any
 * static host and cached by the service worker for offline use. (v2 can drop
 * `output: "export"` once there's a backend.)
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
