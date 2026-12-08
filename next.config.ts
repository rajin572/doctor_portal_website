import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets the dev server accept requests when opened via the machine's LAN IP
  // (e.g. testing on a phone/tablet on the same network) instead of only localhost.
  allowedDevOrigins: ["10.10.13.68"],
  experimental: {
    // Keep visited dynamic pages in the client router cache for 30s, so going back to a filter
    // combination or page you just saw is instant. Mutations call refresh(), which clears it.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
