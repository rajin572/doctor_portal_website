"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { formatNumber } from "@/utils/dateFormet";
import { POP_CLASS } from "./popClass";
import { useState } from "react";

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
    <div className="tfoot">
      <div className="l">
        <span>
          Showing <b className="mono">{from}–{to}</b> of <b className="mono">{formatNumber(total)}</b>
        </span>
        {onLimitChange && (
          <span className="flex items-center gap-1.5">
            Rows per page
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger className="pgsize mono" aria-label={`Rows per page: ${limit}`}>
                {limit}
                <ChevronDown size={14} aria-hidden="true" />
              </PopoverTrigger>
              <PopoverContent className={`${POP_CLASS} w-[88px]`} side="top" align="start">
                {limitOptions.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="opt mono"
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
      <nav className="pg" aria-label="Pagination">
        <button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => go(currentPage - 1)}>
          <ChevronLeft size={15} aria-hidden="true" />
        </button>
        {pageList(currentPage, pages).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} className="gap">…</span>
          ) : (
            <button key={p} type="button" aria-current={p === currentPage ? "page" : undefined} onClick={() => go(p)}>
              {p}
            </button>
          )
        )}
        <button type="button" aria-label="Next page" disabled={currentPage >= pages} onClick={() => go(currentPage + 1)}>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
};

export default ReusablePagination;
