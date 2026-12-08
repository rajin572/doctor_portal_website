"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";

/** Route error inside the shell: the sidebar stays, only the page area shows the error. */
export default function PortalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="content" className="page">
      <div className="panel" style={{ maxWidth: 640 }}>
        <EmptyState
          title="This page didn't load"
          line="The server took too long to answer. Nothing was changed. Try again, or go back to the dashboard."
          action={
            <div className="flex gap-2">
              <Button onClick={reset}>
                <RefreshCw size={16} aria-hidden="true" />
                Try again
              </Button>
              <Button variant="secondary" nativeButton={false} render={<Link href="/dashboard" />}>Go to dashboard</Button>
            </div>
          }
        />
        {error.digest && (
          <div className="muted px-8 pb-6 text-[12.5px]">
            If this keeps happening, send us reference <span className="code">{error.digest}</span>
          </div>
        )}
      </div>
    </main>
  );
}
