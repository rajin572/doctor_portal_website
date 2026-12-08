"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Stethoscope, Users, X } from "lucide-react";
import { Sidebar as SidebarPrimitive, useSidebar } from "@/components/ui/sidebar";
import { NavUser } from "./nav-user";
import type { ShellUser } from "./ShellContext";
import { formatNumber } from "@/utils/dateFormet";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, count: undefined as keyof Counts | undefined },
  { href: "/doctors", label: "Doctors", icon: Stethoscope, count: "doctors" as const },
  { href: "/patients", label: "Patients", icon: Users, count: "patients" as const },
];

interface Counts {
  doctors: number;
  patients: number;
}

/** Deep ink-teal sidebar with live counts. 240px, icon rail at 64px, drawer below 768px (shadcn Sidebar). */
export function Sidebar({ user, counts }: { user: ShellUser | null; counts: Counts | null }) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <SidebarPrimitive collapsible="icon" className="border-r-0" style={{ "--sidebar": "#0e3b38" } as React.CSSProperties}>
      <aside className="side" aria-label="Main navigation">
        <div className="brand" style={isMobile ? { justifyContent: "space-between" } : undefined}>
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setOpenMobile(false)}>
            <span className="brand-mark"><Activity size={16} aria-hidden="true" /></span>
            <span className="brand-name">Doctor Tracker</span>
          </Link>
          {isMobile && (
            <button type="button" className="side-btn" style={{ width: 44, height: 44 }} aria-label="Close navigation" onClick={() => setOpenMobile(false)}>
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
        <nav className="nav" aria-label="Sections">
          {NAV.map(({ href, label, icon: Icon, count }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const value = count && counts ? formatNumber(counts[count]) : undefined;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                title={value ? `${label}, ${value}` : label}
                onClick={() => setOpenMobile(false)}
                style={isMobile ? { height: 48 } : undefined}
              >
                <Icon size={isMobile ? 18 : 16} aria-hidden="true" />
                <span className="nav-l">{label}</span>
                {value && <span className="count">{value}</span>}
              </Link>
            );
          })}
        </nav>
        {user && <NavUser user={user} />}
      </aside>
    </SidebarPrimitive>
  );
}
