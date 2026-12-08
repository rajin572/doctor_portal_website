"use client";

/**
 * Thin progress line at the top of the viewport while a URL-driven navigation (filter, page, range)
 * is re-rendering on the server. It fades in after 150ms, so quick responses never flash it.
 */
export default function PendingBar({ pending, label = "Updating results" }: { pending: boolean; label?: string }) {
  if (!pending) return null;
  return (
    <div className="pbar" role="progressbar" aria-label={label}>
      <span />
    </div>
  );
}
