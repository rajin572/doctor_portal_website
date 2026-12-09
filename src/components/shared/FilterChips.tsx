"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { linkbtn } from "@/styles/ui";

export interface Chip {
  key: string;
  label: string;
}

/** Active filters as removable chips, with "Clear filters" at the end. */
const FilterChips = ({ chips, onRemove, onClear, label = true }: { chips: Chip[]; onRemove?: (key: string) => void; onClear?: () => void; label?: boolean }) => {
  if (!chips.length) return null;
  return (
    <div data-slot="chips" className="flex min-h-[26px] flex-wrap items-center gap-2">
      {label && <span className="text-[13px] text-lighter-color">Filtered by</span>}
      {chips.map((c) => (
        <span key={c.key} className="inline-flex h-[26px] items-center gap-1 rounded-dt-sm bg-secondary-soft pr-1 pl-[9px] text-[13px] whitespace-nowrap text-secondary-color">
          {c.label}
          {onRemove && (
            <button type="button" className="grid size-5 cursor-pointer place-items-center rounded-[4px] border-0 bg-transparent text-inherit outline-none hover:bg-[rgb(19_78_74/.12)] focus-visible:shadow-[0_0_0_2px_rgb(19_78_74/.4)]" aria-label={`Remove filter ${c.label}`} onClick={() => onRemove(c.key)}>
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </span>
      ))}
      {onClear && (
        <button type="button" className={cn(linkbtn, "underline decoration-[rgb(19_78_74/.35)] underline-offset-[3px]")} onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
};

export default FilterChips;
