import type { Metadata } from "next";

/** One place for the site facts used by metadata, robots, sitemap, manifest, JSON-LD and llms.txt. */
export const SITE = {
  name: "Doctor Tracker",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  description:
    "Doctor Tracker is an admin portal for hospital staff to manage doctors and patients, assign patients to doctors and follow patient load on a live dashboard.",
  shortDescription: "Admin portal for doctors, their patients and patient load.",
  locale: "en_US",
  themeColor: "#0e3b38",
  backgroundColor: "#f6f4ef",
  repos: {
    website: "https://github.com/rajin572/doctor_portal_website",
    api: "https://github.com/rajin572/doctor_portal_backend",
  },
} as const;

/** Only the live site is indexable: NEXT_PUBLIC_ALLOW_INDEXING=true there, anything else (local, preview) means off. */
export const allowIndexing = () => process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;

/* app/opengraph-image.tsx; a page that sets openGraph itself has to list it again. */
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE.name}: admin portal for doctors, their patients and patient load` };

type PageMetaInput = { title: string; description: string; path: string; noIndex?: boolean };

/** Title, description, canonical, robots, Open Graph and Twitter for a public page, so pages can't drift apart. */
export const pageMetadata = ({ title, description, path, noIndex = false }: PageMetaInput): Metadata => {
  const index = allowIndexing() && !noIndex;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } } : { index: false, follow: false },
    openGraph: { type: "website", url: path, title, description, siteName: SITE.name, locale: SITE.locale, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
};

/** For signed-in pages: never indexed, but left crawlable so the noindex is seen. */
export const PRIVATE_ROBOTS: Metadata["robots"] = { index: false, follow: false };
