"use client";

import React from "react";
import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../dialog";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "../sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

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

  const header = (TitleC: typeof DialogTitle | typeof SheetTitle, DescC: typeof DialogDescription | typeof SheetDescription, CloseC: typeof DialogClose | typeof SheetClose) => (
    <div className="ov-h">
      {icon}
      <div className="t">
        <TitleC render={<h2 />}>{title}</TitleC>
        {description && <DescC render={<p />}>{description}</DescC>}
      </div>
      {showCloseButton && (
        <CloseC className="ov-x" aria-label="Close" disabled={locked}>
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
          className={cn("bsheet gap-0 border-0 bg-primary-color p-0 max-h-[92svh] rounded-t-[20px] shadow-[var(--shadow-overlay)]", role === "alertdialog" && "cf", className)}
        >
          <div className="grab" aria-hidden="true" />
          {header(SheetTitle, SheetDescription, SheetClose)}
          <div className={cn("ov-b", bodyClassName)}>{children}</div>
          {footer && <div className="ov-f">{footer}</div>}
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
        className={cn(
          "flex max-h-[88svh] flex-col gap-0 rounded-[16px] bg-primary-color p-0 text-[14px] text-base-color shadow-[var(--shadow-overlay)] ring-0",
          WIDTHS[size],
          role === "alertdialog" && "cf",
          className
        )}
      >
        {header(DialogTitle, DialogDescription, DialogClose)}
        <div className={cn("ov-b", bodyClassName)}>{children}</div>
        {footer && <div className="ov-f">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}

export default ReusableModal;
