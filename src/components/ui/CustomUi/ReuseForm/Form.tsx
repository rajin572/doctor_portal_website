"use client";

import { Controller, ControllerProps, FieldPath, FieldValues } from "react-hook-form";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown, EyeIcon, EyeOffIcon, Lock, Search } from "lucide-react";
import { Checkbox } from "../../checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "../../popover";
import { MultiSelect } from "./MultiSelect";
import { FileUpload } from "./FileUpload";
import { DatePicker } from "./ReuseDatePicker";
import { GLAB, INPUT, INPUT_BTN, INPUT_CTRL, INPUT_END, INPUT_PH, INPUT_TA, INPUT_VAL, POP_CLASS, POP_LIST, POP_LOADING, POP_SEARCH, POP_SEARCH_INPUT } from "../popClass";
import { err, field as fieldCls, fieldLabel, hint as hintCls, ibtn, mono as monoCls, opt, optRight, popSep, spin } from "@/styles/ui";
import { cn } from "@/lib/utils";

/* Design fields (design/assets/ui.css .field/.input): label on top with an "Optional" marker for the
   few optional fields (no required asterisks), hint or error underneath. */

type FormControlProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues> = {
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  hint?: ReactNode;
  optional?: boolean;
  disabled?: boolean;
  control: ControllerProps<TFieldValues, TName, TTransformedValues>["control"];
};

type FieldRender<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>, TTransformedValues> = Parameters<ControllerProps<TFieldValues, TName, TTransformedValues>["render"]>[0]["field"] & {
  "aria-invalid": boolean;
  id: string;
  invalid: boolean;
};

type FormBaseProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues> = FormControlProps<TFieldValues, TName, TTransformedValues> & {
  horizontal?: boolean;
  controlFirst?: boolean;
  children: (field: FieldRender<TFieldValues, TName, TTransformedValues>) => ReactNode;
};

export type FormControlFunc<ExtraProps extends Record<string, unknown> = Record<never, never>> = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>(
  props: FormControlProps<TFieldValues, TName, TTransformedValues> & ExtraProps
) => ReactNode;

export function FormBase<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues>({
  children,
  control,
  label,
  name,
  description,
  hint,
  optional,
  controlFirst,
  horizontal,
}: FormBaseProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const invalid = fieldState.invalid;
        const id = String(field.name);
        const controlEl = children({ ...field, id, "aria-invalid": invalid, invalid });
        const message = fieldState.error?.message;
        const below = invalid && message ? (
          <div className={err} id={`${id}-err`} role="alert">
            <AlertCircle size={14} aria-hidden="true" />
            {message}
          </div>
        ) : hint || description ? (
          <div className={hintCls} id={`${id}-hint`}>{hint ?? description}</div>
        ) : null;

        if (horizontal || controlFirst) {
          return (
            <div className={fieldCls}>
              <label htmlFor={id} className={cn(fieldLabel, "items-center gap-2 font-medium")} style={{ justifyContent: "flex-start" }}>
                {controlEl}
                {label}
              </label>
              {below}
            </div>
          );
        }
        return (
          <div className={fieldCls}>
            <label htmlFor={id} className={fieldLabel}>
              {label}
              {optional && <span className="font-normal text-lighter-color">Optional</span>}
            </label>
            {controlEl}
            {below}
          </div>
        );
      }}
    />
  );
}

const describedBy = (id: string, invalid: boolean) => (invalid ? `${id}-err` : `${id}-hint`);

export const FormInput: FormControlFunc<{
  prefix?: ReactNode;
  suffix?: ReactNode;
  placeholder?: string;
  inputClassName?: string;
  type?: string;
  mono?: boolean;
  /** id of a <datalist> with suggestions (e.g. known hospitals). */
  list?: string;
  autoFocus?: boolean;
  autoComplete?: string;
}> = (props) => {
  const { prefix, suffix, placeholder, inputClassName, type, mono, list, autoFocus, autoComplete, disabled, ...restProps } = props;
  return (
    <FormBase {...restProps}>
      {({ invalid, ...field }) => (
        <div className={cn(INPUT, inputClassName)} data-invalid={invalid} data-disabled={disabled}>
          {prefix}
          <input
            {...field}
            value={(field.value as string | undefined) ?? ""}
            type={type}
            placeholder={placeholder}
            disabled={disabled}
            list={list}
            autoFocus={autoFocus}
            autoComplete={autoComplete}
            className={cn(INPUT_CTRL, mono && monoCls)}
            aria-describedby={describedBy(field.id, invalid)}
          />
          {suffix && <span className={INPUT_END}>{suffix}</span>}
        </div>
      )}
    </FormBase>
  );
};

export const FormTextarea: FormControlFunc<{ placeholder?: string; inputClassName?: string; rows?: number }> = (props) => {
  const { placeholder, inputClassName, rows = 3, disabled, ...restProps } = props;
  return (
    <FormBase {...restProps}>
      {({ invalid, ...field }) => (
        <div className={cn(INPUT, INPUT_TA, inputClassName)} data-invalid={invalid} data-disabled={disabled}>
          <textarea className={cn(INPUT_CTRL, "min-h-[62px] resize-y leading-[1.45]!")} {...field} value={(field.value as string | undefined) ?? ""} rows={rows} placeholder={placeholder} disabled={disabled} aria-describedby={describedBy(field.id, invalid)} />
        </div>
      )}
    </FormBase>
  );
};

export const FormPassword: FormControlFunc<{ placeholder?: string; inputClassName?: string; autoFocus?: boolean; autoComplete?: string }> = (props) => {
  const { placeholder, inputClassName, autoFocus, autoComplete = "current-password", disabled, ...restProps } = props;
  const [visible, setVisible] = useState(false);
  return (
    <FormBase {...restProps}>
      {({ invalid, ...field }) => (
        <div className={cn(INPUT, inputClassName)} data-invalid={invalid} data-disabled={disabled}>
          <input
            className={INPUT_CTRL}
            {...field}
            value={(field.value as string | undefined) ?? ""}
            type={visible ? "text" : "password"}
            placeholder={placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            autoComplete={autoComplete}
            aria-describedby={describedBy(field.id, invalid)}
          />
          <span className={INPUT_END}>
            <button type="button" className={ibtn} style={{ width: 28, height: 28 }} onClick={() => setVisible((v) => !v)} aria-label={visible ? "Hide password" : "Show password"} disabled={disabled}>
              {visible ? <EyeOffIcon size={16} aria-hidden="true" /> : <EyeIcon size={16} aria-hidden="true" />}
            </button>
          </span>
        </div>
      )}
    </FormBase>
  );
};

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

/** Design select: input-look trigger with a listbox popover. `locked` shows a lock (e.g. doctor fixed by the page). */
export const FormSelect: FormControlFunc<{ options: SelectOption[]; placeholder?: string; locked?: boolean; lockedLabel?: string }> = ({ options, placeholder = "Select", locked, lockedLabel, disabled, ...props }) => {
  const [open, setOpen] = useState(false);
  return (
    <FormBase {...props}>
      {({ invalid, value, onChange, onBlur, id }) => {
        const current = options.find((o) => o.value === value);
        if (locked) {
          return (
            <div className={INPUT} data-locked="true">
              <span className={INPUT_VAL}>{lockedLabel ?? current?.label}</span>
              <span className={INPUT_END}><Lock size={14} aria-hidden="true" /></span>
            </div>
          );
        }
        return (
          <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) onBlur(); }}>
            <div className={INPUT} data-open={open} data-invalid={invalid} data-disabled={disabled}>
              <PopoverTrigger id={id} className={cn(INPUT_CTRL, INPUT_BTN)} disabled={disabled} aria-invalid={invalid} aria-haspopup="listbox" aria-describedby={describedBy(id, invalid)}>
                {current ? <span className={INPUT_VAL}>{current.label}</span> : <span className={INPUT_PH}>{placeholder}</span>}
                <span className={INPUT_END}><ChevronDown size={16} aria-hidden="true" /></span>
              </PopoverTrigger>
            </div>
            <PopoverContent className={POP_CLASS} style={{ width: "var(--anchor-width)", minWidth: 200 }} align="start" sideOffset={6}>
              <div className={POP_LIST} role="listbox">
                {options.map((o) => (
                  <button key={o.value} type="button" role="option" aria-selected={o.value === value} className={opt} onClick={() => { onChange(o.value); setOpen(false); }}>
                    {o.label}
                    {o.value === value ? <span className={optRight}><Check size={15} aria-hidden="true" /></span> : o.hint ? <span className={optRight}>{o.hint}</span> : null}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        );
      }}
    </FormBase>
  );
};

export const FormDatePicker: FormControlFunc<{ placeholder?: string; disableFuture?: boolean; min?: string }> = ({ placeholder, disableFuture = true, min, disabled, ...props }) => (
  <FormBase {...props}>
    {({ invalid, value, onChange, id }) => (
      <DatePicker id={id} value={(value as string | undefined) || undefined} onChange={(v) => onChange(v ?? "")} placeholder={placeholder} disableFuture={disableFuture} min={min} disabled={disabled} invalid={invalid} />
    )}
  </FormBase>
);

export interface ComboOption {
  value: string;
  label: string;
  hint?: string;
}

/**
 * Searchable select backed by a server action (debounced 300ms). Used by DoctorSelect.
 * `pinned` options are always listed first (e.g. "Unassigned" in edit mode).
 */
export const FormCombobox: FormControlFunc<{
  onSearch: (query: string) => Promise<ComboOption[]>;
  selectedLabel?: string;
  placeholder?: string;
  pinned?: ComboOption[];
  footer?: (count: number, query: string) => ReactNode;
  autoOpen?: boolean;
  onSelectOption?: (option: ComboOption) => void;
}> = ({ onSearch, selectedLabel, placeholder = "Search", pinned = [], footer, autoOpen = false, onSelectOption, disabled, ...props }) => {
  const [open, setOpen] = useState(autoOpen);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ComboOption[] | null>(null);
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const label = picked ?? selectedLabel;
  const [active, setActive] = useState(0);
  const req = useRef(0);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      const id = ++req.current;
      const list = await onSearch(query.trim());
      if (id === req.current) {
        setResults(list);
        setActive(0);
      }
    }, query ? 300 : 0);
    return () => clearTimeout(t);
  }, [open, query, onSearch]);

  return (
    <FormBase {...props}>
      {({ invalid, value, onChange, onBlur, id }) => {
        const all = [...pinned, ...(results ?? [])];
        const choose = (o: ComboOption) => {
          onChange(o.value);
          setPicked(o.label);
          onSelectOption?.(o);
          setOpen(false);
          setQuery("");
        };
        return (
          <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) { onBlur(); setQuery(""); } }}>
            <div className={INPUT} data-open={open} data-invalid={invalid} data-disabled={disabled}>
              <PopoverTrigger id={id} className={cn(INPUT_CTRL, INPUT_BTN)} disabled={disabled} aria-invalid={invalid} aria-haspopup="listbox" aria-describedby={describedBy(id, invalid)}>
                {label ? <span className={INPUT_VAL}>{label}</span> : <span className={INPUT_PH}>{placeholder}</span>}
                <span className={INPUT_END}><ChevronDown size={16} aria-hidden="true" /></span>
              </PopoverTrigger>
            </div>
            <PopoverContent className={POP_CLASS} style={{ width: "var(--anchor-width)", minWidth: 260 }} align="start" sideOffset={6}>
              <div className={POP_SEARCH}>
                <Search size={15} aria-hidden="true" />
                <input
                  className={POP_SEARCH_INPUT}
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a name or a specialization"
                  aria-label="Search doctors"
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(all.length - 1, a + 1)); }
                    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
                    if (e.key === "Enter" && all[active]) { e.preventDefault(); choose(all[active]); }
                  }}
                />
              </div>
              <div className={POP_LIST} role="listbox">
                {all.map((o, i) => (
                  <button key={o.value || "none"} type="button" role="option" aria-selected={o.value === value} className={opt} data-active={i === active} onClick={() => choose(o)}>
                    <span className="overflow-hidden text-ellipsis">{o.label}</span>
                    {o.value === value ? <span className={optRight}><Check size={15} aria-hidden="true" /></span> : o.hint ? <span className={optRight}>{o.hint}</span> : null}
                  </button>
                ))}
                {results === null && <div className={POP_LOADING}><span className={spin} aria-hidden="true" />Searching…</div>}
                {results && results.length === 0 && <div className={POP_LOADING}>No doctors match “{query}”.</div>}
              </div>
              {footer && results && (
                <>
                  <div className={popSep} />
                  <div className={GLAB}>{footer(results.length, query)}</div>
                </>
              )}
            </PopoverContent>
          </Popover>
        );
      }}
    </FormBase>
  );
};

export const FormMultiSelect: FormControlFunc<{ options: Array<{ value: string; label: string }>; placeholder?: string }> = ({ options, placeholder = "Select items...", ...props }) => (
  <FormBase {...props}>
    {({ onChange, value, invalid: _invalid, ...field }) => {
      void _invalid;
      return <MultiSelect {...field} options={options} placeholder={placeholder} value={value || []} onChange={onChange} />;
    }}
  </FormBase>
);

export const FormCheckbox: FormControlFunc = (props) => (
  <FormBase {...props} horizontal controlFirst>
    {({ onChange, value, invalid: _invalid, ...field }) => {
      void _invalid;
      return <Checkbox {...field} checked={value} onCheckedChange={onChange} />;
    }}
  </FormBase>
);

export const FormUpload: FormControlFunc<{ maxFiles?: number; accept?: string }> = ({ maxFiles = 5, accept = "image/*", ...props }) => (
  <FormBase {...props}>
    {({ onChange, value, invalid: _invalid, ...field }) => {
      void _invalid;
      return <FileUpload {...field} maxFiles={maxFiles} accept={accept} value={value || []} onChange={onChange} />;
    }}
  </FormBase>
);
