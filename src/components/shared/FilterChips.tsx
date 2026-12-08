"use client";

import { X } from "lucide-react";

export interface Chip {
  key: string;
  label: string;
}

/** Active filters as removable chips, with "Clear filters" at the end. */
const FilterChips = ({ chips, onRemove, onClear, label = true }: { chips: Chip[]; onRemove?: (key: string) => void; onClear?: () => void; label?: boolean }) => {
  if (!chips.length) return null;
  return (
    <div className="chips">
      {label && <span className="lab">Filtered by</span>}
      {chips.map((c) => (
        <span key={c.key} className="chip">
          {c.label}
          {onRemove && (
            <button type="button" className="x" aria-label={`Remove filter ${c.label}`} onClick={() => onRemove(c.key)}>
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </span>
      ))}
      {onClear && (
        <button type="button" className="linkbtn u" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
};

export default FilterChips;
