"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import { GLAB, POP_CLASS, POP_LIST, POP_LOADING, POP_SEARCH, POP_SEARCH_INPUT } from "../popClass";
import { fsel, fselIdle, fselLabelSet, fselSet, opt, optRight, popSep, spin } from "@/styles/ui";
import { cn } from "@/lib/utils";

export interface FilterOption {
  value: string;
  label: React.ReactNode;
  /** Plain text for search highlighting and the trigger. */
  text?: string;
  /** Right-aligned hint (e.g. specialization). */
  hint?: React.ReactNode;
}

interface SearchableConfig {
  /** Server lookup (debounced 300ms); return at most ~20 options. */
  onSearch: (query: string) => Promise<FilterOption[]>;
  /** Always listed first, above the results (e.g. "Unassigned"). */
  pinned?: FilterOption[];
  footer?: (count: number, query: string) => React.ReactNode;
  placeholder?: string;
}

interface ReuseFilterSelectProps {
  label: string;
  value?: string;
  /** Text shown in the trigger for the current value when it isn't in `options` (searchable mode). */
  valueLabel?: string;
  onChange: (value: string | undefined) => void;
  options?: FilterOption[];
  icon?: React.ReactNode;
  allowClear?: boolean;
  searchable?: SearchableConfig;
  className?: string;
  width?: number;
  align?: "start" | "end";
}

const highlight = (text: string, q: string) => {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
};

/** Outline filter button; tinted teal when set. Opens a list, or a search box backed by a server action. */
const ReuseFilterSelect: React.FC<ReuseFilterSelectProps> = ({ label, value, valueLabel, onChange, options = [], icon, allowClear = true, searchable, className, width = 260, align = "start" }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FilterOption[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    if (!open || !searchable) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const id = ++reqId.current;
      setLoading(true);
      const list = await searchable.onSearch(query.trim());
      if (id === reqId.current) {
        setResults(list);
        setLoading(false);
        setActive(0);
      }
    }, query ? 300 : 0);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [open, query, searchable]);

  const list = useMemo(() => (searchable ? [...(searchable.pinned ?? []), ...(results ?? [])] : options), [searchable, results, options]);
  const current = [...options, ...(searchable?.pinned ?? []), ...(results ?? [])].find((o) => o.value === value);
  const shown = current ? current.text ?? (typeof current.label === "string" ? current.label : valueLabel) : valueLabel;
  const isSet = value !== undefined && value !== "";

  const choose = (v: string | undefined) => {
    setOpen(false);
    setQuery("");
    onChange(v);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (e.key === "Enter" && list[active]) { e.preventDefault(); choose(list[active].value); }
  };

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}>
      <PopoverTrigger data-slot="fsel" className={cn(fsel, isSet ? fselSet : fselIdle, className)} aria-haspopup="listbox">
        {icon}
        {isSet ? (
          <>
            <span className={fselLabelSet}>{label}</span>
            <span className="max-w-[180px] overflow-hidden text-ellipsis">{shown ?? value}</span>
          </>
        ) : (
          <span>{label}</span>
        )}
        {open ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
      </PopoverTrigger>
      <PopoverContent className={POP_CLASS} style={{ width }} align={align} sideOffset={6}>
        {searchable && (
          <div className={POP_SEARCH}>
            <Search size={15} aria-hidden="true" />
            <input className={POP_SEARCH_INPUT} autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} placeholder={searchable.placeholder ?? "Search"} aria-label={`Search ${label.toLowerCase()}`} />
          </div>
        )}
        <div className={POP_LIST} role="listbox" aria-label={label}>
          {allowClear && isSet && (
            <>
              <button type="button" className={opt} onClick={() => choose(undefined)}>
                Any {label.toLowerCase()}
              </button>
              <div className={popSep} />
            </>
          )}
          {searchable?.pinned?.map((o, i) => (
            <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={opt} data-active={active === i} onClick={() => choose(o.value)}>
              {o.label}
              {o.value === value && <span className={optRight}><Check size={15} aria-hidden="true" /></span>}
            </button>
          ))}
          {searchable?.pinned?.length ? <div className={popSep} /> : null}
          {loading && results === null ? (
            <div className={POP_LOADING}><span className={spin} aria-hidden="true" />Searching…</div>
          ) : (
            (searchable ? results ?? [] : options).map((o, idx) => {
              const i = idx + (searchable?.pinned?.length ?? 0);
              const text = o.text ?? (typeof o.label === "string" ? o.label : "");
              return (
                <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={opt} data-active={searchable ? active === i : undefined} onClick={() => choose(o.value)}>
                  <span className="overflow-hidden text-ellipsis">{searchable && text ? highlight(text, query) : o.label}</span>
                  {o.value === value ? <span className={optRight}><Check size={15} aria-hidden="true" /></span> : o.hint ? <span className={optRight}>{o.hint}</span> : null}
                </button>
              );
            })
          )}
          {searchable && results && results.length === 0 && !loading && <div className={POP_LOADING}>No doctors match “{query}”.</div>}
        </div>
        {searchable?.footer && results && (
          <>
            <div className={popSep} />
            <div className={GLAB}>{searchable.footer(results.length, query)}</div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default ReuseFilterSelect;
