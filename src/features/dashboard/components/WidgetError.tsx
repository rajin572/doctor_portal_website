"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Failed widget keeps its size and offers a retry; the rest of the dashboard stays live. */
export default function WidgetError({ title, what, span }: { title: string; what: string; span?: boolean }) {
  const router = useRouter();
  return (
    <div className={`card${span ? " span2" : ""}`} style={{ minHeight: 280 }}>
      <h3>{title}</h3>
      <div className="werr" role="alert">
        <b>Couldn&apos;t load {what}.</b>
        <span>The rest of the dashboard is up to date. Try again in a moment.</span>
        <Button variant="secondary" size="sm" onClick={() => router.refresh()}>
          <RefreshCw size={14} aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  );
}
