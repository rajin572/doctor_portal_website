"use client";

/**
 * Thin progress line at the top of the viewport while a URL-driven navigation (filter, page, range)
 * is re-rendering on the server. It fades in after 150ms, so quick responses never flash it.
 */
export default function PendingBar({ pending, label = "Updating results" }: { pending: boolean; label?: string }) {
  if (!pending) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 bottom-auto z-60 h-0.5 animate-pbar-in overflow-hidden bg-[rgb(19_78_74/.10)] opacity-0 motion-reduce:opacity-100"
      role="progressbar"
      aria-label={label}
    >
      <span className="block h-full w-[32%] animate-pbar-run rounded-[2px] bg-(image:--grad-bar) motion-reduce:w-full motion-reduce:opacity-60" />
    </div>
  );
}
