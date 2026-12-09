import type { NextConfig } from "next";
import { HTML_LIMITED_BOT_UA_RE } from "next/dist/shared/lib/router/utils/html-bots";

/* Only the live site may be indexed (NEXT_PUBLIC_ALLOW_INDEXING=true there). Everywhere else every response says noindex. */
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

/* Crawlers that should get metadata in <head> instead of streamed into the body. */
const CRAWLERS = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "CCBot", "meta-externalagent"];

const nextConfig: NextConfig = {
  /* config options here */
  // Lets the dev server accept requests when opened via the machine's LAN IP
  // (e.g. testing on a phone/tablet on the same network) instead of only localhost.
  allowedDevOrigins: ["10.10.13.68"],
  htmlLimitedBots: new RegExp([HTML_LIMITED_BOT_UA_RE.source, ...CRAWLERS].join("|"), "i"),
  async headers() {
    return allowIndexing ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  experimental: {
    // Keep visited dynamic pages in the client router cache for 30s, so going back to a filter
    // combination or page you just saw is instant. Mutations call refresh(), which clears it.
    staleTimes: { dynamic: 30 },
  },
};

export default nextConfig;
