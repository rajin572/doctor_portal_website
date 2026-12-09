"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Stethoscope, Users, X } from "lucide-react";
import { Sidebar as SidebarPrimitive, useSidebar } from "@/components/ui/sidebar";
import { NavUser, SIDE_BTN } from "./nav-user";
import type { ShellUser } from "./ShellContext";
import { formatNumber } from "@/utils/dateFormet";

/* collapsed icon rail: the outer shadcn wrapper is `group` with data-collapsible="icon" */
const RAIL_HIDE = "group-data-[collapsible=icon]:hidden";
const BRAND = "flex h-10 items-center gap-2.5 px-1.5 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-sidebar-active";
const BRAND_MARK = "grid size-7 flex-none place-items-center rounded-[7px] bg-sidebar-active text-sidebar";
const NAV_LINK =
  "group/nav flex h-[38px] items-center gap-2.5 rounded-[6px] px-2.5 font-medium whitespace-nowrap text-sidebar-ink outline-none transition-[background,color] duration-[120ms] ease-out-dt not-aria-[current=page]:hover:bg-[rgb(255_255_255/.07)] not-aria-[current=page]:hover:text-white aria-[current=page]:bg-sidebar-active aria-[current=page]:text-sidebar focus-visible:shadow-[0_0_0_3px_rgb(159_211_203/.45)] group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0";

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
      <aside className="flex h-full flex-col gap-1 px-3 pt-3.5 pb-3 text-sidebar-ink" aria-label="Main navigation">
        <div className={`${BRAND} group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0`} style={isMobile ? { justifyContent: "space-between" } : undefined}>
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setOpenMobile(false)}>
            <span className={BRAND_MARK}><Activity size={16} aria-hidden="true" /></span>
            <span className={RAIL_HIDE}>Doctor Tracker</span>
          </Link>
          {isMobile && (
            <button type="button" className={SIDE_BTN} style={{ width: 44, height: 44 }} aria-label="Close navigation" onClick={() => setOpenMobile(false)}>
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>
        <nav className="mt-[22px] grid gap-0.5" aria-label="Sections">
          {NAV.map(({ href, label, icon: Icon, count }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            const value = count && counts ? formatNumber(counts[count]) : undefined;
            return (
              <Link
                key={href}
                href={href}
                className={NAV_LINK}
                aria-current={active ? "page" : undefined}
                title={value ? `${label}, ${value}` : label}
                onClick={() => setOpenMobile(false)}
                style={isMobile ? { height: 48 } : undefined}
              >
                <Icon size={isMobile ? 18 : 16} aria-hidden="true" />
                <span className={RAIL_HIDE}>{label}</span>
                {value && <span className={`ml-auto font-mono text-[12px] text-sidebar-muted tabular-nums group-aria-[current=page]/nav:text-secondary-color ${RAIL_HIDE}`}>{value}</span>}
              </Link>
            );
          })}
        </nav>
        {user && <NavUser user={user} />}
      </aside>
    </SidebarPrimitive>
  );
}
