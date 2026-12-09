"use client";

import React from "react";
import { X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "../sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { trapTab } from "@/utils/trapTab";
import { BS_B, BS_F, BS_F_ROW, BS_H, GRAB, OV_B, OV_DESC, OV_F, OV_H, OV_T, OV_TITLE, OV_X } from "./ReuseableModal";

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
        onKeyDown={trapTab}
        style={bottom ? undefined : ({ width, maxWidth: "100vw" } as React.CSSProperties)}
        className={cn(
          "gap-0 border-0 bg-primary-color p-0 text-[14px] text-base-color shadow-[var(--shadow-overlay)] sm:max-w-none",
          bottom && "max-h-[94svh] rounded-t-[20px]",
          className
        )}
      >
        {bottom && <div className={GRAB} aria-hidden="true" />}
        <div className={cn(OV_H, bottom ? BS_H : "border-b border-line-color pb-4")}>
          <div className={OV_T}>
            <SheetTitle render={<h2 />} className={OV_TITLE}>{title}</SheetTitle>
            {description && <SheetDescription render={<p />} className={OV_DESC}>{description}</SheetDescription>}
          </div>
          <SheetClose className={OV_X} aria-label="Close" disabled={locked}>
            <X size={18} aria-hidden="true" />
          </SheetClose>
        </div>
        <div className={cn(OV_B, bottom ? BS_B : "flex-1")}>{children}</div>
        {footer && <div className={cn(OV_F, bottom && BS_F, bottom && BS_F_ROW)}>{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}

export default ReusableSheet;
