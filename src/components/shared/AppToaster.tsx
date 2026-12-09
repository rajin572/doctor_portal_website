"use client";

import { Toaster } from "sonner";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { spin } from "@/styles/ui";

const TOAST =
  "flex w-[372px] max-w-[calc(100vw-24px)] items-start gap-2.5 rounded-dt border border-[rgb(255_255_255/.06)] bg-[#1c2321] px-3.5 py-3 font-sans text-[14px] text-[#f1efe9] [box-shadow:0_8px_20px_-12px_rgb(0_0_0/.3)] max-md:w-auto [&_[data-icon]]:mt-px [&_[data-icon]]:flex [&_[data-icon]]:flex-none [&_[data-content]]:grid [&_[data-content]]:min-w-0 [&_[data-content]]:flex-1 [&_[data-content]]:gap-0.5 [&_[data-title]]:font-medium [&_[data-description]]:text-[13px] [&_[data-description]]:text-[#b9c2be] [&_[data-button]]:mt-px [&_[data-button]]:cursor-pointer [&_[data-button]]:[border:0] [&_[data-button]]:p-0 [&_[data-button]]:text-[13px] [&_[data-button]]:font-medium [&_[data-button]]:whitespace-nowrap [&_[data-button]]:text-[#a6e3ea] [&_[data-button]]:[background:none] [&_[data-button]]:[font-family:inherit] [&_[data-button]:hover]:underline [&_[data-button]:hover]:underline-offset-3";

/** Dark ink toasts (design): bottom-right on desktop, top on phones; success 5s, errors 8s. */
export default function AppToaster() {
  const isMobile = useIsMobile();
  return (
    <Toaster
      position={isMobile ? "top-center" : "bottom-right"}
      visibleToasts={isMobile ? 1 : 3}
      gap={8}
      offset={24}
      mobileOffset={12}
      duration={5000}
      icons={{
        success: <CircleCheck size={16} className="text-[#8fd1a8]" aria-hidden="true" />,
        error: <CircleAlert size={16} className="text-[#f2a27f]" aria-hidden="true" />,
        info: <Info size={16} className="text-[#b9c2be]" aria-hidden="true" />,
        loading: <span className={cn(spin, "mt-[3px] text-[#b9c2be]")} aria-hidden="true" />,
      }}
      toastOptions={{ unstyled: true, classNames: { toast: TOAST } }}
    />
  );
}
