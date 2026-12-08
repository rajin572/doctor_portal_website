"use client";

import React from "react";
import { cn } from "@/lib/utils";

type Tab<T extends string> = { label: string; value: T; disabled?: boolean };

interface ReusableTabsProps<T extends string> {
  tabs: Tab<T>[];
  activeTab: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/** Segmented control (design .range): pill track with the active tab on the ink gradient. Arrow keys move between tabs. */
const ReusableTabs = <T extends string>({ tabs, activeTab, onChange, ariaLabel, className }: ReusableTabsProps<T>) => {
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = tabs[(index + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    onChange(next.value);
    (e.currentTarget.parentElement?.querySelectorAll("button")[tabs.indexOf(next)] as HTMLButtonElement | undefined)?.focus();
  };
  return (
    <div className={cn("range", className)} role="tablist" aria-label={ariaLabel}>
      {tabs.map((t, i) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === activeTab}
          tabIndex={t.value === activeTab ? 0 : -1}
          disabled={t.disabled}
          onClick={() => onChange(t.value)}
          onKeyDown={(e) => onKeyDown(e, i)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
};

export default ReusableTabs;
