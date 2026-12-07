import type { NextConfig } from "next";

/**
 * Static export: the whole app is plain files in out/ that can be hosted on any
 * static host and cached by the service worker for offline use. (v2 can drop
 * `output: "export"` once there's a backend.)
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
