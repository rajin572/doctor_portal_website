import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Familjen_Grotesk } from "next/font/google";
import AppToaster from "@/components/shared/AppToaster";
import { SITE } from "@/lib/seo/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/* Display serif for titles, stat numbers and monograms (free stand-in for Cagliari, OFL). */
const familjen = Familjen_Grotesk({ variable: "--font-familjen", weight: ["500", "600", "700"], subsets: ["latin"] });

/* Defaults for every page. Pages are noindex unless they opt in (only /login does, and only on the live site). */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.shortDescription,
  applicationName: SITE.name,
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale, title: SITE.name, description: SITE.shortDescription },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.shortDescription },
};

export const viewport: Viewport = { themeColor: SITE.themeColor };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${familjen.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
