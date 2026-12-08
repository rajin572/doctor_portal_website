"use client";

import { Toaster } from "sonner";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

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
        success: <CircleCheck size={16} className="t-ok" aria-hidden="true" />,
        error: <CircleAlert size={16} className="t-bad" aria-hidden="true" />,
        info: <Info size={16} className="t-neu" aria-hidden="true" />,
        loading: <span className="spin" aria-hidden="true" />,
      }}
      toastOptions={{ unstyled: true, classNames: { toast: "dt-toast" } }}
    />
  );
}
