"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { card, cardTitle } from "@/styles/ui";
import { span2 } from "../styles";

/** Failed widget keeps its size and offers a retry; the rest of the dashboard stays live. */
export default function WidgetError({ title, what, span }: { title: string; what: string; span?: boolean }) {
  const router = useRouter();
  return (
    <div className={cn(card, span && span2)} style={{ minHeight: 280 }}>
      <h2 className={cardTitle}>{title}</h2>
      <div className="grid justify-items-start gap-1.5 pt-7 pb-2" role="alert">
        <b className="font-medium">Couldn&apos;t load {what}.</b>
        <span className="text-[13px] text-lighter-color">The rest of the dashboard is up to date. Try again in a moment.</span>
        <Button variant="secondary" size="sm" onClick={() => router.refresh()}>
          <RefreshCw size={14} aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}
