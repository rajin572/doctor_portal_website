"use client";

import React from "react";
import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "../sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { trapTab } from "@/utils/trapTab";

/* overlay parts, shared with ReuseableSheet */
export const OV_H = "flex items-start gap-3 px-6 pt-5";
export const OV_T = "min-w-0 flex-1";
export const OV_TITLE = "m-0 tracking-[-0.01em]";
export const OV_DESC = "mt-1";
export const OV_X =
  "-mt-1.5 -mr-2 grid size-8 flex-none cursor-pointer place-items-center rounded-[6px] border-0 bg-transparent text-lighter-color outline-none hover:bg-highlight-color hover:text-base-color focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)]";
export const OV_B = "min-h-0 overflow-auto px-6 py-5";
export const OV_F = "flex flex-none items-center justify-end gap-2 border-t border-line-color bg-input-color px-6 py-3.5";
/* bottom sheet (phones) */
export const GRAB = "mx-auto mt-2 h-1 w-9 flex-none rounded-[2px] bg-line-strong";
export const BS_H = "px-4 pt-3.5 pb-0";
export const BS_B = "flex-1 p-4";
/* Phone sheet footer: 44px buttons. Side by side they share the row; a confirm stacks them full width
   (flex-1 there would set a 0 basis in a column and squash them to the text height). */
export const BS_F = "bg-primary-color px-4 pt-3 pb-4 [&_[data-slot=button]]:h-11";
export const BS_F_ROW = "[&_[data-slot=button]]:flex-1";
export const BS_F_STACK = "flex-col-reverse items-stretch";

const WIDTHS = { sm: "sm:max-w-[440px]", md: "sm:max-w-[520px]", lg: "sm:max-w-[560px]", xl: "sm:max-w-[640px]" } as const;

interface ReusableModalProps {
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: keyof typeof WIDTHS;
  /** Leading icon in the header (confirm dialogs). */
  icon?: React.ReactNode;
  showCloseButton?: boolean;
  /** While true the dialog can't be dismissed by Esc or the scrim (e.g. saving). */
  locked?: boolean;
  role?: "dialog" | "alertdialog";
  className?: string;
  bodyClassName?: string;
}

/**
 * Modal on desktop, bottom sheet below 768px (design: every modal and confirm becomes a bottom sheet
 * on phones). Header: title + description + close; body scrolls; footer sits on the warm strip.
 */
function ReusableModal({
  trigger,
  title,
  description,
  children,
  footer,
  open,
  onOpenChange,
  size = "lg",
  icon,
  showCloseButton = true,
  locked = false,
  role = "dialog",
  className,
  bodyClassName,
}: ReusableModalProps) {
  const isMobile = useIsMobile();
  const handleOpenChange = (next: boolean) => {
    if (!next && locked) return;
    onOpenChange?.(next);
  };

  const cf = role === "alertdialog";
  const header = (bottom: boolean, TitleC: typeof DialogTitle | typeof SheetTitle, DescC: typeof DialogDescription | typeof SheetDescription, CloseC: typeof DialogClose | typeof SheetClose) => (
    <div className={cn(OV_H, bottom && BS_H)}>
      {icon}
      <div className={OV_T}>
        <TitleC render={<h2 />} className={OV_TITLE}>{title}</TitleC>
        {description && <DescC render={<p />} className={OV_DESC}>{description}</DescC>}
      </div>
      {showCloseButton && (
        <CloseC className={OV_X} aria-label="Close" disabled={locked}>
          <X size={18} aria-hidden="true" />
        </CloseC>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          role={role}
          onKeyDown={trapTab}
          className={cn("gap-0 border-0 bg-primary-color p-0 max-h-[92svh] rounded-t-[20px] shadow-[var(--shadow-overlay)]", className)}
        >
          <div className={GRAB} aria-hidden="true" />
          {header(true, SheetTitle, SheetDescription, SheetClose)}
          <div className={cn(OV_B, BS_B, bodyClassName)}>{children}</div>
          {footer && <div className={cn(OV_F, BS_F, cf ? BS_F_STACK : BS_F_ROW)}>{footer}</div>}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent
        showCloseButton={false}
        role={role}
        onKeyDown={trapTab}
        className={cn(
          "flex max-h-[88svh] flex-col gap-0 rounded-[16px] bg-primary-color p-0 text-[14px] text-base-color shadow-[var(--shadow-overlay)] ring-0",
          WIDTHS[size],
          className
        )}
      >
        {header(false, DialogTitle, DialogDescription, DialogClose)}
        <div className={cn(OV_B, cf && "pt-3.5", bodyClassName)}>{children}</div>
        {footer && <div className={cn(OV_F, "rounded-b-dt-lg")}>{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}

export default ReusableModal;
