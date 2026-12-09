import type { Metadata } from "next";
import LoginArt from "@/features/auth/components/LoginArt";
import LoginForm from "@/features/auth/components/LoginForm";
import { getDemoCredentials } from "@/helpers/config/envConfig";
import JsonLd from "@/lib/seo/JsonLd";
import { websiteSchema, webApplicationSchema } from "@/lib/seo/schema";
import { SITE, pageMetadata } from "@/lib/seo/site";

/* The one public page: indexable on the live site, canonical without ?next= or ?expired=. */
export const metadata: Metadata = pageMetadata({
  title: `Sign in · ${SITE.name}, admin portal for doctors and patients`,
  description:
    "Sign in to Doctor Tracker to manage doctors and patients, assign patients to doctors and see admissions, conditions and patient load on one dashboard.",
  path: "/login",
});

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <div className="grid min-h-svh grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)] max-md:grid-rows-[auto_1fr]">
      <JsonLd data={[websiteSchema(), webApplicationSchema()]} />
      <LoginArt />
      <div className="relative isolate grid place-items-center bg-background-color p-10 before:absolute before:inset-0 before:-z-1 before:bg-(image:--grad-aurora) before:opacity-55 before:content-[''] before:[mask-image:radial-gradient(90%_70%_at_100%_0%,#000,transparent)] max-md:[align-items:start] max-md:justify-items-stretch max-md:px-4 max-md:pt-7 max-md:pb-8">
        <LoginForm next={next} expired={sp.expired === "1"} demo={getDemoCredentials()} />
      </div>
    </div>
  );
}
