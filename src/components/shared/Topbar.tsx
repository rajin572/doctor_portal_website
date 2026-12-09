"use client";

import Link from "next/link";
import { ArrowLeft, Menu, PanelLeft } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { MobileAccountMenu } from "./nav-user";
import { useShell } from "./ShellContext";
import { formatToday } from "@/utils/dateFormet";
import { cn } from "@/lib/utils";
import { ibtn, mono, tap, tbSep } from "@/styles/ui";

/* Liquid glass: translucent fill, blurred backdrop, a gradient hairline (::before, masked to the 1px padding ring)
   and two soft highlights (::after). */
const TOPBAR = cn(
  "sticky top-3 z-30 isolate mx-5 mt-3 mb-0 h-[52px] flex-none items-center gap-3 rounded-[18px] pr-2 pl-2.5 bg-[rgb(255_255_255/.22)]",
  "[backdrop-filter:blur(18px)_saturate(190%)_brightness(1.04)] not-supports-[backdrop-filter:blur(1px)]:bg-[rgb(255_255_255/.9)]",
  "[box-shadow:inset_0_1px_1px_rgb(255_255_255/.85),inset_0_-1px_1px_rgb(255_255_255/.35),inset_0_0_18px_rgb(255_255_255/.30),0_1px_2px_rgb(14_59_56/.06)]",
  "before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:p-px before:content-['']",
  "before:bg-[linear-gradient(135deg,rgb(255_255_255/.95),rgb(255_255_255/.30)_28%,rgb(14_59_56/.10)_52%,rgb(255_255_255/.20)_74%,rgb(255_255_255/.90))]",
  "before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
  "after:pointer-events-none after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:content-['']",
  "after:bg-[radial-gradient(60%_140%_at_0%_0%,rgb(255_255_255/.45),transparent_55%),radial-gradient(40%_120%_at_100%_100%,rgb(255_255_255/.30),transparent_60%)]"
);
const M_TOP = cn(
  "sticky top-0 z-30 flex h-14 flex-none items-center gap-1.5 pr-2 pl-1.5 bg-[rgb(255_255_255/.26)]",
  "[backdrop-filter:blur(18px)_saturate(190%)_brightness(1.04)] not-supports-[backdrop-filter:blur(1px)]:bg-[rgb(255_255_255/.9)]",
  "[box-shadow:inset_0_1px_1px_rgb(255_255_255/.8),inset_0_-1px_0_rgb(255_255_255/.75),inset_0_0_18px_rgb(255_255_255/.25),0_1px_0_rgb(14_59_56/.06)]"
);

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
      <header className={cn(TOPBAR, "hidden md:flex")}>
        <button type="button" className={ibtn} aria-label="Toggle sidebar" title="Toggle sidebar (Ctrl+B)" onClick={toggleSidebar}>
          <PanelLeft size={16} aria-hidden="true" />
        </button>
        <span className={cn(tbSep, "bg-[rgb(14_59_56/.12)]")} />
        <nav className="flex min-w-0 items-center gap-2 text-[14px] whitespace-nowrap text-lighter-color" aria-label="Breadcrumb">
          {crumbs.map((c, i) =>
            i === crumbs.length - 1 ? (
              <b key={i} aria-current="page" className="overflow-hidden font-medium text-ellipsis text-base-color">{c.label}</b>
            ) : (
              <span key={i} className="flex items-center gap-2">
                <Link href={c.href ?? "#"} className="hover:text-base-color">{c.label}</Link>
                <span className="text-line-strong" aria-hidden="true">/</span>
              </span>
            )
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2 text-[13px] text-lighter-color">
          <span className={cn("inline-flex h-9 items-center rounded-[12px] bg-[rgb(255_255_255/.38)] px-3.5 whitespace-nowrap text-base-color [box-shadow:inset_0_1px_1px_rgb(255_255_255/.95),inset_0_-1px_1px_rgb(14_59_56/.05),0_1px_3px_rgb(14_59_56/.07)]", mono)} suppressHydrationWarning>{formatToday()}</span>
        </div>
      </header>
      <header className={cn(M_TOP, "md:hidden")}>
        {back ? (
          <Link className={tap} href={back.href} aria-label={`Back to ${back.label}`}>
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
        ) : (
          <button type="button" className={tap} aria-label="Open navigation" onClick={() => setOpenMobile(true)}>
            <Menu size={20} aria-hidden="true" />
          </button>
        )}
        <span className="flex-1 overflow-hidden text-[16px] font-semibold text-ellipsis whitespace-nowrap">{title ?? crumbs[crumbs.length - 1]?.label}</span>
        {mobileActions ?? (user && <MobileAccountMenu user={user} />)}
      </header>
    </>
  );
}
