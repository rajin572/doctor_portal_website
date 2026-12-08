"use client";

import React from "react";
import ReusablePagination from "./ReusablePagination";
import { cn } from "@/lib/utils";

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
    <div className="panel">
      <div className="tbl-wrap">
        <table className={cn("tbl", sticky && "is-sticky")} aria-busy={pending || undefined}>
          {caption && <caption className="sr">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i} scope="col" className={cn(c.align === "right" && "r", c.headerClassName)} style={c.width ? { width: c.width } : undefined}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          {!isEmpty && (
            <tbody>
              {data.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row)}
                  className={rowClassName?.(row)}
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
                    <td key={colIndex} className={cn(c.align === "right" && "r", c.cellClassName)}>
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
