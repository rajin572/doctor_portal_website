/** Overrides the shadcn popover defaults with the design's popover surface (12px radius, hairline, overlay shadow). */
export const POP_CLASS =
  "w-auto gap-0 rounded-[12px] border border-line-color bg-primary-color p-1 text-[14px] text-base-color shadow-[var(--shadow-overlay)] ring-0 [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-secondary-color";

/* Parts of the popover menus (rows use ui `opt`). */
export const POP_LIST = "max-h-[280px] overflow-y-auto";
export const POP_SEARCH = "-mx-1 -mt-1 mb-1 flex h-9 items-center gap-2 border-b border-line-color px-3 text-lighter-color";
export const POP_SEARCH_INPUT = "min-w-0 flex-1 border-0 bg-transparent [font:inherit] text-base-color outline-none";
export const POP_LOADING = "flex items-center gap-2 p-2.5 text-[13px] text-lighter-color";
export const GLAB = "px-2.5 pt-1.5 pb-1 text-[12px] text-lighter-color";

/* Input-look field box and its parts (FormInput, FormSelect, DatePicker …). */
export const INPUT =
  "relative flex h-10 min-w-0 items-center gap-2 rounded-dt border border-line-strong bg-primary-color px-3 text-[14px] whitespace-nowrap text-base-color transition-[border-color,box-shadow] duration-[120ms] ease-out-dt hover:not-focus-within:border-[#bdb8aa] focus-within:border-secondary-color focus-within:shadow-[0_0_0_3px_rgb(19_78_74/.16)] data-[open=true]:shadow-[0_0_0_3px_rgb(19_78_74/.16)] data-[open=true]:not-data-[invalid=true]:border-secondary-color data-[invalid=true]:not-data-[disabled=true]:border-error-color data-[invalid=true]:focus-within:shadow-[0_0_0_3px_rgb(192_38_45/.16)] data-[disabled=true]:cursor-not-allowed data-[disabled=true]:border-line-color data-[disabled=true]:bg-highlight-color data-[disabled=true]:text-lighter-color data-[locked=true]:border-line-color data-[locked=true]:bg-highlight-color";
export const INPUT_TA = "h-auto min-h-[84px] items-start px-3 py-2.5 whitespace-normal";
/** The native control (or trigger button) filling the field box. */
export const INPUT_CTRL =
  "h-full min-w-0 flex-1 border-0 bg-transparent p-0 [font:inherit] text-inherit outline-none placeholder:text-placeholder placeholder:opacity-100 [&[type=number]]:[appearance:textfield]";
export const INPUT_BTN = "flex cursor-pointer items-center gap-2 text-left";
export const INPUT_VAL = "flex-1 overflow-hidden text-ellipsis";
export const INPUT_PH = "flex-1 overflow-hidden text-ellipsis text-placeholder";
export const INPUT_END = "ml-auto flex items-center gap-1.5 text-lighter-color";

