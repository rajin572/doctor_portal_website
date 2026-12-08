"use client";

import Link from "next/link";
import { ArrowLeft, Menu, PanelLeft } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { MobileAccountMenu } from "./nav-user";
import { useShell } from "./ShellContext";
import { formatToday } from "@/utils/dateFormet";

export interface Crumb {
  label: string;
  href?: string;
}

interface TopbarProps {
  crumbs: Crumb[];
  /** Phone top bar title (defaults to the last crumb). */
  title?: string;
  /** Phone: back arrow instead of the menu button. */
  back?: { href: string; label: string };
  /** Phone: replaces the account avatar (e.g. the doctor ⋯ menu). */
  mobileActions?: React.ReactNode;
}

/** Desktop: floating liquid-glass capsule with collapse button, breadcrumb and today's date. Phone: full-width glass bar. */
export default function Topbar({ crumbs, title, back, mobileActions }: TopbarProps) {
  const { toggleSidebar, setOpenMobile } = useSidebar();
  const { user } = useShell();
  return (
    <>
      <header className="topbar hidden md:flex">
        <button type="button" className="ibtn" aria-label="Toggle sidebar" title="Toggle sidebar (Ctrl+B)" onClick={toggleSidebar}>
          <PanelLeft size={16} aria-hidden="true" />
        </button>
        <span className="tb-sep" />
        <nav className="crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) =>
            i === crumbs.length - 1 ? (
              <b key={i} aria-current="page">{c.label}</b>
            ) : (
              <span key={i} className="flex items-center gap-2">
                <Link href={c.href ?? "#"}>{c.label}</Link>
                <span className="sep" aria-hidden="true">/</span>
              </span>
            )
          )}
        </nav>
        <div className="right">
          <span className="today mono" suppressHydrationWarning>{formatToday()}</span>
        </div>
      </header>
      <header className="m-top md:hidden">
        {back ? (
          <Link className="tap" href={back.href} aria-label={`Back to ${back.label}`}>
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className="tap" aria-label="Open navigation" onClick={() => setOpenMobile(true)}>
            <Menu size={20} aria-hidden="true" />
          </button>
        )}
        <span className="t">{title ?? crumbs[crumbs.length - 1]?.label}</span>
        {mobileActions ?? (user && <MobileAccountMenu user={user} />)}
      </header>
    </>
  );
}
