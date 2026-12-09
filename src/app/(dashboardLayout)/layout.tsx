import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PRIVATE_ROBOTS } from "@/lib/seo/site";
import ResponsiveSidebarProvider from "@/components/shared/ResponsiveSidebarProvider";
import { Sidebar } from "@/components/shared/Sidebar";
import { ShellProvider } from "@/components/shared/ShellContext";
import TimeZoneCookie from "@/components/shared/TimeZoneCookie";
import { getCurrentUser } from "@/service/AuthService/AuthServiceAPi";
import { fetchWithAuth } from "@/lib/fetchWraper";
import TagTypes from "@/helpers/TagTypes";
import type { IDashboardSummary } from "@/types";

/* Portal shell: ink-teal sidebar with live counts (one small fetch, tag `dashboard`, so counts update
   after any mutation) and the scrolling main column. Each page renders its own Topbar (breadcrumb,
   phone title/back/actions). */
/* Signed-in pages are never indexed. */
export const metadata: Metadata = { robots: PRIVATE_ROBOTS };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const [user, summary] = await Promise.all([
    getCurrentUser(),
    fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] }),
  ]);
  const counts = summary.success ? { doctors: summary.data.totalDoctors, patients: summary.data.totalPatients } : null;
  const shellUser = user ? { fullName: user.fullName, email: user.email } : null;

  return (
    <ResponsiveSidebarProvider defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"} initialTablet={cookieStore.get("dt_vp")?.value === "tablet"}>
      <a href="#content" className="absolute top-[-48px] left-3 z-60 rounded-[6px] bg-white px-3 py-2 font-medium text-secondary-color [box-shadow:0_0_0_3px_rgb(19_78_74/.28)] focus:top-2.5">Skip to content</a>
      <TimeZoneCookie />
      <Sidebar user={shellUser} counts={counts} />
      <ShellProvider user={shellUser}>
        <div className="relative isolate flex h-svh min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-1 before:h-[360px] before:bg-(image:--grad-aurora) before:content-[''] before:[mask-image:linear-gradient(#000_35%,transparent)]">{children}</div>
      </ShellProvider>
    </ResponsiveSidebarProvider>
  );
}
