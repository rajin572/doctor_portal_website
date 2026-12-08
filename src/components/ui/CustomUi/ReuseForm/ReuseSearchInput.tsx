"use client";

import React, { ChangeEvent, useCallback, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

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
    <div className={cn("search", className)} role="search" style={width ? ({ ["--search-w" as string]: `${width}px` } as React.CSSProperties) : undefined}>
      <Search size={16} aria-hidden="true" />
      <input
        ref={inputRef}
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
      <button type="button" className="ibtn search-clear" style={{ width: 24, height: 24 }} aria-label="Clear search" onClick={clear}>
        <X size={14} aria-hidden="true" />
      </button>
      {shortcut && (
        <span className="search-hint" aria-hidden="true">
          <span className="kbd hidden md:inline">/</span>
        </span>
      )}
    </div>
  );
};

export default ReuseSearchInput;
