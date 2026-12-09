import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mono } from "@/styles/ui";

/** Root 404, outside the shell so it also works for signed-out visitors. */
export default function NotFound() {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] px-4 py-4 md:px-10 md:py-7">
      <div className="flex h-10 items-center gap-2.5 px-1.5 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-sidebar-active" style={{ color: "var(--color-base-color)", padding: 0 }}>
        <span className="grid size-7 flex-none place-items-center rounded-[7px] bg-sidebar-active text-sidebar" style={{ background: "var(--dt-sidebar)", color: "var(--color-sidebar-active)" }}>
          <Activity size={16} aria-hidden="true" />
        </span>
        <span>Doctor Tracker</span>
      </div>
      <main className="mx-auto grid max-w-[460px] content-center justify-items-start gap-2.5 pb-[10%]">
        <span className={`${mono} text-lighter-color`}>404</span>
        <h1 className="m-0 text-[26px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[32px]">Page not found</h1>
        <p className="m-0 mb-2 text-lighter-color">There&apos;s nothing at this address. Check it, or go back to the dashboard.</p>
        <Button nativeButton={false} render={<Link href="/dashboard" />}>
          <ArrowLeft size={16} aria-hidden="true" />
          Go to dashboard
        </Button>
      </main>
    </div>
  );
}
