import { ImageResponse } from "next/og";
import { SITE } from "@/lib/seo/site";

export const alt = "Doctor Tracker: admin portal for doctors, their patients and patient load";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PULSE = "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2";

/* Share card in the sign-in page's look: deep teal, fine grid, the pulse mark. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: SITE.themeColor,
          backgroundImage:
            "linear-gradient(rgba(201,217,214,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(201,217,214,.07) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          color: "#f6f4ef",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#f6f4ef", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={SITE.themeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d={PULSE} />
            </svg>
          </div>
          <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: -0.5 }}>{SITE.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>Every doctor, every patient, one record.</div>
          <div style={{ fontSize: 30, color: "#8fb0ab", maxWidth: 900 }}>{SITE.shortDescription}</div>
        </div>
      </div>
    ),
    size
  );
}
