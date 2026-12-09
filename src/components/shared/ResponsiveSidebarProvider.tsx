"use client";

import { useCallback, useEffect, useState } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";

const TABLET = "(min-width: 768px) and (max-width: 1279px)";
const WEEK = 60 * 60 * 24 * 7;

interface Props {
  /** The desktop preference from the `sidebar_state` cookie. */
  defaultOpen: boolean;
  /** From the `dt_vp` cookie, so a tablet gets the collapsed sidebar in the server HTML (no flash). */
  initialTablet: boolean;
  children: React.ReactNode;
}

/**
 * Between 768 and 1279 px the expanded sidebar (240 px) leaves too little room for the toolbars and
 * tables, so the sidebar starts as the icon rail there. Opening it on a tablet is temporary: the
 * desktop preference in `sidebar_state` is left as it was. Phones keep shadcn's sheet.
 */
export default function ResponsiveSidebarProvider({ defaultOpen, initialTablet, children }: Props) {
  const [desktopOpen, setDesktopOpen] = useState(defaultOpen);
  const [tablet, setTablet] = useState(initialTablet);
  const [tabletOpen, setTabletOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(TABLET);
    const sync = () => {
      setTablet(mq.matches);
      setTabletOpen(false);
      document.cookie = `dt_vp=${mq.matches ? "tablet" : "other"}; path=/; max-age=${WEEK}; samesite=lax`;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!tablet) return setDesktopOpen(open);
      setTabletOpen(open);
      // shadcn writes `sidebar_state` right after this call; put the desktop preference back.
      queueMicrotask(() => {
        document.cookie = `sidebar_state=${desktopOpen}; path=/; max-age=${WEEK}`;
      });
    },
    [tablet, desktopOpen]
  );

  return (
    <SidebarProvider open={tablet ? tabletOpen : desktopOpen} onOpenChange={onOpenChange}>
      {children}
    </SidebarProvider>
  );
}
