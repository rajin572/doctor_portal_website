import { cookies } from "next/headers";
import { SidebarProvider } from "@/components/ui/sidebar";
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
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const [user, summary] = await Promise.all([
    getCurrentUser(),
    fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] }),
  ]);
  const counts = summary.success ? { doctors: summary.data.totalDoctors, patients: summary.data.totalPatients } : null;
  const shellUser = user ? { fullName: user.fullName, email: user.email } : null;

  return (
    <SidebarProvider defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}>
      <a href="#content" className="skip">Skip to content</a>
      <TimeZoneCookie />
      <Sidebar user={shellUser} counts={counts} />
      <ShellProvider user={shellUser}>
        <div className="main">{children}</div>
      </ShellProvider>
    </SidebarProvider>
  );
}
