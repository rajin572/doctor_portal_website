"use client";

import React, { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableSheet from "@/components/ui/CustomUi/ReuseableSheet";
import FilterChips, { type Chip } from "./FilterChips";

interface ListToolbarProps {
  search: React.ReactNode;
  /** Desktop: inline after the search box. */
  filters: React.ReactNode;
  /** Phones: content of the bottom filters sheet (defaults to `filters`). */
  mobileFilters?: React.ReactNode;
  chips: Chip[];
  onRemoveChip: (key: string) => void;
  onClear: () => void;
}

/**
 * Layout-only wrapper: search + filters + chips on desktop; on phones the filters move into a bottom
 * sheet behind a "Filters (n)" button. Each change updates the URL straight away, so "Done" only closes.
 */
const ListToolbar = ({ search, filters, mobileFilters, chips, onRemoveChip, onClear }: ListToolbarProps) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="toolbar">
      <div className="tb-row hidden md:flex">
        {search}
        {filters}
      </div>
      <div className="tb-row flex-nowrap md:hidden">
        {search}
        <Button variant="secondary" onClick={() => setOpen(true)} aria-label={chips.length ? `Filters, ${chips.length} on` : "Filters"}>
          <SlidersHorizontal size={16} aria-hidden="true" />
          Filters
          {chips.length > 0 && <span className="cnt">{chips.length}</span>}
        </Button>
      </div>
      <div className="hidden md:block">
        <FilterChips chips={chips} onRemove={onRemoveChip} onClear={onClear} />
      </div>
      <div className="md:hidden">
        <FilterChips chips={chips} onRemove={onRemoveChip} label={false} />
      </div>
      <ReusableSheet
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        title="Filters"
        description={chips.length ? `${chips.length} ${chips.length === 1 ? "filter" : "filters"} on` : "No filters on"}
        footer={
          <>
            <Button variant="secondary" onClick={onClear}>Clear all</Button>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </>
        }
      >
        <div className="form">{mobileFilters ?? filters}</div>
      </ReusableSheet>
    </div>
  );
};

export default ListToolbar;
