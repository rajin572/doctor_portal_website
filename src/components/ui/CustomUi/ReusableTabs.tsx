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
    <div className={cn("inline-flex gap-0.5 rounded-[999px] border border-line-strong bg-[rgb(255_255_255/.7)] p-[3px] backdrop-blur-[8px]", className)} role="tablist" aria-label={ariaLabel}>
      {tabs.map((t, i) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          className="h-[30px] cursor-pointer rounded-[999px] border-0 border-none border-current bg-transparent px-3 text-[13px] whitespace-nowrap text-lighter-color outline-none transition-[background,color] duration-[120ms] ease-out-dt hover:not-aria-selected:text-base-color focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)] aria-selected:bg-(image:--grad-ink) aria-selected:font-medium aria-selected:text-white"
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
