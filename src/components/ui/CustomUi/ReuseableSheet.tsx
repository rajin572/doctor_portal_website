"use client";

import React from "react";
import { X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "../sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface ReusableSheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  side?: "right" | "left" | "bottom";
  /** Width of the side sheet in px (desktop). */
  width?: number;
  locked?: boolean;
  className?: string;
}

/** Side sheet (480px) on desktop; bottom sheet on phones or when side="bottom". */
function ReusableSheet({ open, onOpenChange, trigger, title, description, children, footer, side = "right", width = 480, locked = false, className }: ReusableSheetProps) {
  const isMobile = useIsMobile();
  const bottom = isMobile || side === "bottom";
  const handleOpenChange = (next: boolean) => {
    if (!next && locked) return;
    onOpenChange?.(next);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      {trigger && <SheetTrigger render={trigger} />}
      <SheetContent
        side={bottom ? "bottom" : side}
        showCloseButton={false}
        style={bottom ? undefined : ({ width, maxWidth: "100vw" } as React.CSSProperties)}
        className={cn(
          "gap-0 border-0 bg-primary-color p-0 text-[14px] text-base-color shadow-[var(--shadow-overlay)] sm:max-w-none",
          bottom ? "bsheet max-h-[94svh] rounded-t-[20px]" : "sheet-side",
          className
        )}
      >
        {bottom && <div className="grab" aria-hidden="true" />}
        <div className="ov-h">
          <div className="t">
            <SheetTitle render={<h2 />}>{title}</SheetTitle>
            {description && <SheetDescription render={<p />}>{description}</SheetDescription>}
          </div>
          <SheetClose className="ov-x" aria-label="Close" disabled={locked}>
            <X size={18} aria-hidden="true" />
          </SheetClose>
        </div>
        <div className="ov-b">{children}</div>
        {footer && <div className="ov-f">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}

export default ReusableSheet;
