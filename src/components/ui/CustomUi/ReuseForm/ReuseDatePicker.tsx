"use client";

import * as React from "react";
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import { POP_CLASS } from "../popClass";
import { formatDate } from "@/utils/dateFormet";
import { cn } from "@/lib/utils";

/* Dates travel as "YYYY-MM-DD" strings (calendar dates, no time zone shifts). */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const todayKey = () => {
  const t = new Date();
  return keyOf(t.getFullYear(), t.getMonth(), t.getDate());
};

interface CalendarProps {
  value?: string;
  onChange: (value: string | undefined) => void;
  disableFuture?: boolean;
  min?: string;
}

const MIN_YEAR = 1900;
const YEARS_PER_PAGE = 12;

/** Monday-first month grid with Today / Clear (design .cal). Click the title to jump by year, then month. */
export function MonthCalendar({ value, onChange, disableFuture = true, min }: CalendarProps) {
  const today = todayKey();
  const todayY = Number(today.slice(0, 4));
  const todayM = Number(today.slice(5, 7)) - 1;
  const initial = value ?? today;
  const [view, setView] = React.useState({ y: Number(initial.slice(0, 4)), m: Number(initial.slice(5, 7)) - 1 });
  const [mode, setMode] = React.useState<"days" | "months" | "years">("days");
  const maxYear = disableFuture ? todayY : todayY + 20;
  const lowYear = Math.max(MIN_YEAR, min ? Number(min.slice(0, 4)) : MIN_YEAR);
  const [yearStart, setYearStart] = React.useState(0);

  const first = new Date(Date.UTC(view.y, view.m, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const prevDays = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
  const tail = (7 - ((lead + days) % 7)) % 7;
  const nextMonthStart = keyOf(view.m === 11 ? view.y + 1 : view.y, (view.m + 1) % 12, 1);
  const move = (delta: number) => setView((v) => ({ y: v.y + Math.floor((v.m + delta) / 12), m: (((v.m + delta) % 12) + 12) % 12 }));

  const openYears = () => {
    setYearStart(Math.max(lowYear, Math.min(view.y - 8, maxYear - (YEARS_PER_PAGE - 1))));
    setMode("years");
  };
  const monthBlocked = (y: number, m: number) => (disableFuture && (y > todayY || (y === todayY && m > todayM))) || (!!min && keyOf(y, m, 31) < min);
  const pickYear = (y: number) => {
    let m = view.m;
    while (m > 0 && monthBlocked(y, m) && disableFuture && y === todayY) m -= 1;
    setView({ y, m });
    setMode("months");
  };

  let title: React.ReactNode;
  let prevLabel = "Previous month";
  let nextLabel = "Next month";
  let prevOff = false;
  let nextOff = disableFuture && nextMonthStart > today;
  let onPrev = () => move(-1);
  let onNext = () => move(1);
  if (mode === "days") {
    title = (
      <button type="button" className="cal-t" aria-label="Choose month and year" onClick={openYears}>
        {MONTHS[view.m]} {view.y}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
    );
  } else if (mode === "months") {
    title = (
      <button type="button" className="cal-t" aria-label="Choose year" onClick={openYears}>
        {view.y}
        <ChevronDown size={14} aria-hidden="true" />
      </button>
    );
    prevLabel = "Previous year";
    nextLabel = "Next year";
    prevOff = view.y <= lowYear;
    nextOff = view.y >= maxYear;
    onPrev = () => setView((v) => ({ ...v, y: v.y - 1 }));
    onNext = () => setView((v) => ({ ...v, y: v.y + 1 }));
  } else {
    title = <span>{yearStart} – {Math.min(yearStart + YEARS_PER_PAGE - 1, maxYear)}</span>;
    prevLabel = "Earlier years";
    nextLabel = "Later years";
    prevOff = yearStart <= lowYear;
    nextOff = yearStart + YEARS_PER_PAGE > maxYear;
    onPrev = () => setYearStart((y) => Math.max(lowYear, y - YEARS_PER_PAGE));
    onNext = () => setYearStart((y) => y + YEARS_PER_PAGE);
  }

  return (
    <div className="cal">
      <div className="cal-h">
        <button type="button" className="ibtn" aria-label={prevLabel} disabled={prevOff} onClick={onPrev}>
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <span aria-live="polite">{title}</span>
        <button type="button" className="ibtn" aria-label={nextLabel} disabled={nextOff} onClick={onNext}>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
      {mode === "years" && (
        <div className="cal-g pick y">
          {Array.from({ length: YEARS_PER_PAGE }, (_, i) => yearStart + i)
            .filter((y) => y <= maxYear)
            .map((y) => (
              <button key={y} type="button" className={cn(y === view.y && "sel", y === todayY && y !== view.y && "today")} aria-pressed={y === view.y} onClick={() => pickYear(y)}>
                {y}
              </button>
            ))}
        </div>
      )}
      {mode === "months" && (
        <div className="cal-g pick">
          {MONTHS.map((name, m) => {
            const off = monthBlocked(view.y, m);
            return (
              <button
                key={name}
                type="button"
                className={cn(m === view.m && "sel", view.y === todayY && m === todayM && m !== view.m && "today", off && "fut")}
                disabled={off}
                aria-pressed={m === view.m}
                onClick={() => { setView((v) => ({ ...v, m })); setMode("days"); }}
              >
                {name.slice(0, 3)}
              </button>
            );
          })}
        </div>
      )}
      {mode === "days" && (
        <div className="cal-g" role="grid">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <span key={d} className="dow" aria-hidden="true">{d}</span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`p${i}`} className="out" aria-hidden="true">{prevDays - lead + i + 1}</span>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const k = keyOf(view.y, view.m, i + 1);
            const fut = disableFuture && k > today;
            const beforeMin = !!min && k < min;
            return (
              <button
                key={k}
                type="button"
                className={cn(k === value && "sel", k === today && k !== value && "today", (fut || beforeMin) && "fut")}
                disabled={fut || beforeMin}
                aria-pressed={k === value}
                aria-label={formatDate(k)}
                onClick={() => onChange(k)}
              >
                {i + 1}
              </button>
            );
          })}
          {Array.from({ length: tail }, (_, i) => (
            <span key={`n${i}`} className="out" aria-hidden="true">{i + 1}</span>
          ))}
        </div>
      )}
      <div className="cal-f">
        <button type="button" className="linkbtn" onClick={() => onChange(today)}>Today</button>
        <button type="button" className="linkbtn" style={{ color: "var(--color-lighter-color)" }} onClick={() => onChange(undefined)}>Clear</button>
      </div>
    </div>
  );
}

type DatePickerProps = {
  value?: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  disableFuture?: boolean;
  min?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
};

/** Form field date picker (input look). */
export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, placeholder = "DD Mon YYYY", disableFuture = true, min, disabled, invalid, id, className }) => {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("input", className)} data-open={open} data-invalid={invalid} data-disabled={disabled}>
        <PopoverTrigger id={id} className="input-btn" disabled={disabled} aria-invalid={invalid}>
          {value ? <span className="val mono">{formatDate(value)}</span> : <span className="ph-t">{placeholder}</span>}
          <span className="end"><CalendarIcon size={16} aria-hidden="true" /></span>
        </PopoverTrigger>
      </div>
      <PopoverContent className={POP_CLASS} align="start" sideOffset={6}>
        <MonthCalendar value={value} disableFuture={disableFuture} min={min} onChange={(v) => { onChange(v); setOpen(false); }} />
      </PopoverContent>
    </Popover>
  );
};

/** Toolbar date filter (outline .fsel button, tinted when set). */
export const DateFilter: React.FC<{ label: string; value?: string; onChange: (value: string | undefined) => void; min?: string }> = ({ label, value, onChange, min }) => {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn("fsel", value && "set")}>
        <CalendarIcon size={15} aria-hidden="true" />
        {value ? (
          <>
            <span className="l">{label}</span>
            <span className="mono">{formatDate(value)}</span>
          </>
        ) : (
          <span>{label}</span>
        )}
        {open ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
      </PopoverTrigger>
      <PopoverContent className={POP_CLASS} align="start" sideOffset={6}>
        <MonthCalendar value={value} min={min} onChange={(v) => { onChange(v); setOpen(false); }} />
      </PopoverContent>
    </Popover>
  );
};
