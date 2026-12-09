import type { MetadataRoute } from "next";
import { SITE, allowIndexing } from "@/lib/seo/site";

/* Search and AI crawlers. A crawler that matches a named group ignores "*", so every group repeats the rules. */
const AI_CRAWLERS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot",
  "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot", "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing()) return { rules: { userAgent: "*", disallow: "/" } };
  /* Signed-in pages are not blocked here: they carry noindex, and a crawler has to fetch them to see it. */
  const rule = { allow: "/", disallow: "/api/" };
  return {
    rules: [{ userAgent: "*", ...rule }, { userAgent: AI_CRAWLERS, ...rule }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
