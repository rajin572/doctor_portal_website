"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { formatNumber } from "@/utils/dateFormet";
import { POP_CLASS } from "./popClass";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { mono, opt } from "@/styles/ui";

const B = cn(mono, "font-medium text-base-color");
const PG_BTN =
  "inline-grid h-8 min-w-8 cursor-pointer place-items-center rounded-[8px] border-0 bg-transparent px-1.5 text-[13px] text-base-color tabular-nums outline-none focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)] disabled:cursor-default disabled:opacity-35 aria-[current=page]:bg-secondary-soft aria-[current=page]:font-semibold aria-[current=page]:text-secondary-color [&:hover:not(:disabled):not([aria-current=page])]:bg-highlight-color";

interface ReusablePaginationProps {
  currentPage: number;
  setCurrentPage: (page: number) => void;
  limit: number;
  total: number;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
}

const pageList = (page: number, pages: number): (number | "gap")[] => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 4, "gap", pages];
  if (page >= pages - 2) return [1, "gap", pages - 3, pages - 2, pages - 1, pages];
  return [1, "gap", page - 1, page, page + 1, "gap", pages];
};

/** Table footer: "Showing 1–10 of 42", rows-per-page select and page buttons. */
const ReusablePagination = ({ currentPage, setCurrentPage, limit, total, onLimitChange, limitOptions = [10, 20, 50] }: ReusablePaginationProps) => {
  const [open, setOpen] = useState(false);
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total ? (currentPage - 1) * limit + 1 : 0;
  const to = Math.min(total, currentPage * limit);
  const go = (p: number) => p >= 1 && p <= pages && p !== currentPage && setCurrentPage(p);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-color py-2.5 pr-3 pl-4 text-[13px] whitespace-nowrap text-lighter-color max-md:py-2 max-md:pr-2 max-md:pl-3">
      <div className="flex items-center gap-4">
        <span>
          Showing <b className={B}>{from}–{to}</b> of <b className={B}>{formatNumber(total)}</b>
        </span>
        {onLimitChange && (
          <span className="flex items-center gap-1.5">
            Rows per page
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                className={cn(
                  "inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-line-strong bg-primary-color pr-1.5 pl-[9px] text-[13px] text-base-color outline-none focus-visible:border-secondary-color focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.16)] aria-expanded:border-secondary-color aria-expanded:shadow-[0_0_0_3px_rgb(19_78_74/.16)]",
                  // the old .pgsize reset font (font: inherit), which dropped .mono's tabular figures but kept its tracking
                  "tracking-[-0.005em]"
                )}
                aria-label={`Rows per page: ${limit}`}>
                {limit}
                <ChevronDown size={14} aria-hidden="true" />
              </PopoverTrigger>
              <PopoverContent className={`${POP_CLASS} w-[88px]`} side="top" align="start">
                {limitOptions.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={cn(opt, mono)}
                    data-selected={n === limit}
                    onClick={() => {
                      setOpen(false);
                      onLimitChange(n);
                    }}
                  >
                    {n}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
          </span>
        )}
      </div>
      <nav className="flex items-center gap-0.5" aria-label="Pagination">
        <button type="button" className={PG_BTN} aria-label="Previous page" disabled={currentPage <= 1} onClick={() => go(currentPage - 1)}>
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        {pageList(currentPage, pages).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} className="w-6 text-center text-lighter-color">…</span>
          ) : (
            <button key={p} type="button" className={PG_BTN} aria-current={p === currentPage ? "page" : undefined} onClick={() => go(p)}>
              {p}
            </button>
          )
        )}
        <button type="button" className={PG_BTN} aria-label="Next page" disabled={currentPage >= pages} onClick={() => go(currentPage + 1)}>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
};

export default ReusablePagination;
