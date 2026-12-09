"use client";

import React from "react";
import ReusablePagination from "./ReusablePagination";
import { cn } from "@/lib/utils";
import { panel } from "@/styles/ui";

export interface Column<T> {
  header: React.ReactNode;
  /** Field for the default cell; use `render` for anything richer. */
  accessorKey?: keyof T;
  render?: (value: unknown, row: T, index: number) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
  align?: "left" | "right";
  width?: number;
}

interface ReusableTableProps<T> {
  data: T[];
  columns: Column<T>[];
  getRowKey: (row: T) => string;
  rowClassName?: (row: T) => string | undefined;
  onRowClick?: (row: T) => void;
  rowLabel?: (row: T) => string;
  /** Dims the rows while the server renders the next page or filter (useTransition). */
  pending?: boolean;
  /** Shown under the header when there are no rows. */
  emptyState?: React.ReactNode;
  /** Sticky first column for narrow screens. */
  sticky?: boolean;
  caption?: string;
  pagination?: boolean;
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  limit?: number;
  total?: number;
  onLimitChange?: (limit: number) => void;
}

/* Row states for `rowClassName` (the row is `group/row`, so cells can react to row hover). */
export const ROW_CRIT =
  "[&>td:first-child]:shadow-[inset_2px_0_0_var(--color-error-color)] [[data-sticky]_&>td:first-child]:shadow-[inset_2px_0_0_var(--color-error-color),1px_0_0_var(--color-line-color)]";
export const ROW_SEL = "[&>td]:!bg-secondary-soft";
export const ROW_FLASH = "[&>td]:animate-flash";
/* Row actions: hidden until the row is hovered or focused (always shown on touch screens). */
export const ROW_ACTS =
  "inline-flex gap-0.5 opacity-0 transition-opacity duration-[120ms] ease-out-dt group-focus-within/row:opacity-100 group-hover/row:opacity-100 [@media(hover:none)]:opacity-100";
export const SR = "absolute size-px overflow-hidden [clip:rect(0_0_0_0)] whitespace-nowrap";

const TH = "h-10 border-b border-line-color bg-input-color px-4 text-left text-[12.5px] font-medium whitespace-nowrap text-lighter-color";
const TD =
  "h-[52px] border-b border-line-color bg-primary-color px-4 align-middle whitespace-nowrap transition-[opacity,background] duration-[160ms,120ms] ease-out-dt";
const STICKY = "sticky left-0 z-[1] shadow-[1px_0_0_var(--color-line-color)]";

/** Hairline table on a white panel; hover/focus reveal row actions; footer pagination. */
function ReusableTable<T>({
  data,
  columns,
  getRowKey,
  rowClassName,
  onRowClick,
  rowLabel,
  pending = false,
  emptyState,
  sticky = false,
  caption,
  pagination = false,
  currentPage = 1,
  setCurrentPage = () => {},
  limit = 10,
  total = 0,
  onLimitChange,
}: ReusableTableProps<T>) {
  const isEmpty = data.length === 0;

  return (
    <div className={panel}>
      <div className="overflow-x-auto">
        <table
          className="w-full border-separate border-spacing-0 text-[14px] [&[aria-busy=true]>tbody>tr>td]:opacity-55"
          data-sticky={sticky || undefined}
          aria-busy={pending || undefined}
        >
          {caption && <caption className={SR}>{caption}</caption>}
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i} scope="col" className={cn(TH, c.align === "right" && "text-right", sticky && i === 0 && STICKY, c.headerClassName)} style={c.width ? { width: c.width } : undefined}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          {!isEmpty && (
            <tbody className="[&>tr:focus-visible>td]:bg-[#fbfaf6] [&>tr:focus-visible>td:first-child]:shadow-[inset_3px_0_0_var(--color-secondary-color)] [&>tr:focus-within>td]:bg-[#fbfaf6] [&>tr:hover>td]:bg-[#fbfaf6] [&>tr:last-child>td]:border-b-0">
              {data.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row)}
                  className={cn("group/row focus-visible:outline-none", onRowClick && "cursor-pointer", rowClassName?.(row))}
                  data-clickable={onRowClick ? "true" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick && rowLabel ? rowLabel(row) : undefined}
                  onClick={
                    onRowClick
                      ? (e) => {
                          if ((e.target as HTMLElement).closest("a,button,[role=menuitem]")) return;
                          onRowClick(row);
                        }
                      : undefined
                  }
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === "Enter" && e.target === e.currentTarget) onRowClick(row);
                        }
                      : undefined
                  }
                >
                  {columns.map((c, colIndex) => (
                    <td key={colIndex} className={cn(TD, c.align === "right" && "text-right", sticky && colIndex === 0 && STICKY, c.cellClassName)}>
                      {c.render ? c.render(c.accessorKey ? row[c.accessorKey] : undefined, row, rowIndex) : c.accessorKey ? (row[c.accessorKey] as React.ReactNode) : null}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
      {isEmpty
        ? emptyState
        : pagination && (
            <ReusablePagination currentPage={currentPage} setCurrentPage={setCurrentPage} limit={limit} total={total} onLimitChange={onLimitChange} />
          )}
    </div>
  );
}

export default ReusableTable;
