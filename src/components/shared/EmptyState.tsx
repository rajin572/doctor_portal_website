import React from "react";

/** Quiet empty state: serif title, one line, then the single next action. */
export const EMPTY = "grid max-w-[560px] justify-items-start gap-1.5 px-8 pt-12 pb-[52px] [&_[data-slot=chips]]:mt-0.5 [&_[data-slot=chips]]:mb-3";
export const EMPTY_TITLE = `m-0 font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.02em]`;
export const EMPTY_LINE = "mx-0 mt-0 mb-2.5 text-lighter-color";

const EmptyState = ({ title, line, action, extra }: { title: React.ReactNode; line: React.ReactNode; action?: React.ReactNode; extra?: React.ReactNode }) => (
  <div className={EMPTY}>
    <h2 className={EMPTY_TITLE}>{title}</h2>
    <p className={EMPTY_LINE}>{line}</p>
    {extra}
    {action}
  </div>
);

export default EmptyState;
