"use client";

import React, { ChangeEvent, useCallback, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ibtn, kbd } from "@/styles/ui";

const SEARCH =
  "flex h-9 w-[var(--search-w,340px)] max-w-full items-center gap-2 rounded-dt border border-line-strong bg-primary-color pr-2 pl-[11px] text-[14px] whitespace-nowrap text-lighter-color transition-[border-color,box-shadow] duration-[120ms] ease-out-dt hover:not-focus-within:border-[#bdb8aa] focus-within:border-secondary-color focus-within:shadow-[0_0_0_3px_rgb(19_78_74/.16)] max-md:h-11 max-md:w-auto max-md:min-w-0 max-md:flex-1";

interface ReuseSearchInputProps {
  placeholder?: string;
  setSearch: (value: string) => void;
  /** Optional: list pages driven by the URL reset the page themselves. */
  setPage?: (page: number) => void;
  debounceDelay?: number;
  className?: string;
  /** Value from the URL. Pre-fills the field and follows outside changes (chip removed, filters
   *  cleared) without making it controlled, so typing never re-renders the list or loses focus. */
  defaultValue?: string;
  /** Show the "/" hint and focus the field when "/" is pressed anywhere on the page. */
  shortcut?: boolean;
  ariaLabel?: string;
  width?: number;
}

/** Debounced (300ms) search box. Uncontrolled so typing never re-renders the list. */
const ReuseSearchInput: React.FC<ReuseSearchInputProps> = ({
  placeholder = "Search",
  setSearch,
  setPage,
  debounceDelay = 300,
  className,
  defaultValue,
  shortcut = true,
  ariaLabel,
  width,
}) => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Last value this field sent, to tell our own URL updates from outside ones. */
  const lastPushed = useRef(defaultValue ?? "");

  useEffect(() => {
    const next = defaultValue ?? "";
    if (next === lastPushed.current || !inputRef.current) return;
    lastPushed.current = next;
    inputRef.current.value = next;
  }, [defaultValue]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || target.closest("input,textarea,select,[contenteditable=true]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const push = useCallback(
    (value: string, delay: number) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        lastPushed.current = value.trim();
        setPage?.(1);
        setSearch(value.trim());
      }, delay);
    },
    [setPage, setSearch]
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    push(e.target.value, debounceDelay);
  };

  const clear = () => {
    if (inputRef.current) inputRef.current.value = "";
    push("", 0);
    inputRef.current?.focus();
  };

  return (
    <div className={cn(SEARCH, className)} role="search" style={width ? ({ ["--search-w" as string]: `${width}px` } as React.CSSProperties) : undefined}>
      <Search size={16} aria-hidden="true" />
      <input
        ref={inputRef}
        className="peer h-full min-w-0 flex-1 border-0 bg-transparent [font:inherit] text-base-color outline-none placeholder:text-placeholder placeholder:opacity-100 [&::-webkit-search-cancel-button]:hidden"
        type="search"
        placeholder={placeholder}
        defaultValue={defaultValue}
        onChange={handleChange}
        onKeyDown={(e) => {
          if (e.key === "Escape" && e.currentTarget.value) clear();
          if (e.key === "Enter") push(e.currentTarget.value, 0);
        }}
        aria-label={ariaLabel ?? placeholder}
        autoComplete="off"
        spellCheck={false}
      />
      {/* Clear button vs "/" hint is switched in CSS (input:placeholder-shown), so typing never re-renders. */}
      <button type="button" className={cn(ibtn, "peer-placeholder-shown:hidden")} style={{ width: 24, height: 24 }} aria-label="Clear search" onClick={clear}>
        <X size={14} aria-hidden="true" />
      </button>
      {shortcut && (
        <span className="peer-not-placeholder-shown:hidden" aria-hidden="true">
          <span className={cn(kbd, "hidden md:inline")}>/</span>
        </span>
      )}
    </div>
  );
};

export default ReuseSearchInput;
