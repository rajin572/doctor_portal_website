import type { MetadataRoute } from "next";
import { absoluteUrl, allowIndexing } from "@/lib/seo/site";

/* The sign-in page is the only public, indexable page; everything else needs an admin session and is noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing()) return [];
  return [{ url: absoluteUrl("/login") }];
}
