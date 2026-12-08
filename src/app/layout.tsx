import type { Metadata } from "next";
import { Geist, Geist_Mono, Familjen_Grotesk } from "next/font/google";
import AppToaster from "@/components/shared/AppToaster";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/* Display serif for titles, stat numbers and monograms (free stand-in for Cagliari, OFL). */
const familjen = Familjen_Grotesk({ variable: "--font-familjen", weight: ["500", "600", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Doctor Tracker", template: "%s · Doctor Tracker" },
  description: "Admin portal for doctors, their patients and patient load.",
  robots: { index: false, follow: false },
};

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
