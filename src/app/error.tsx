"use client";

import { Button } from "@/components/ui/button";
import { EMPTY, EMPTY_LINE, EMPTY_TITLE } from "@/components/shared/EmptyState";

export default function RootError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center p-6">
      <div className={EMPTY}>
        <h3 className={EMPTY_TITLE}>Something didn&apos;t load</h3>
        <p className={EMPTY_LINE}>Nothing was changed. Try again in a moment.</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
