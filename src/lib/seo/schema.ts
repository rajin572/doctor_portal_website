import { SITE, absoluteUrl } from "./site";

/** Facts only: what the sign-in page shows and what the code does. No ratings, prices or company details. */
export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${absoluteUrl("/")}#website`,
  name: SITE.name,
  url: absoluteUrl("/"),
  description: SITE.description,
  inLanguage: "en",
});

export const webApplicationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": `${absoluteUrl("/")}#app`,
  name: SITE.name,
  url: absoluteUrl("/login"),
  description: SITE.description,
  applicationCategory: "HealthApplication",
  operatingSystem: "Web browser",
  browserRequirements: "A current version of Chrome, Edge, Firefox or Safari",
  isAccessibleForFree: true,
  inLanguage: "en",
  featureList: [
    "Doctor list with search, filters and pagination",
    "Patient list with condition, doctor, gender and admission date filters",
    "Assign and unassign patients to doctors",
    "Safe doctor delete that shows which patients become unassigned",
    "Dashboard with admissions trend, condition breakdown and patients per doctor",
  ],
  codeRepository: [SITE.repos.website, SITE.repos.api],
  isPartOf: { "@id": `${absoluteUrl("/")}#website` },
});
