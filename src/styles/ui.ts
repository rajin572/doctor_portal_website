/* Tailwind class strings that several components share. Component-only styles live in the component itself. */

/* type */
export const mono = "tabular-nums lining-nums tracking-[-0.005em]";
export const code = "font-mono text-[12.5px] tracking-[-0.01em]";
export const disp = "font-display font-semibold tracking-[-0.02em]";

/* focus rings */
export const ring = "outline-none focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)]";
export const ringSoft = "outline-none focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.16)]";
export const ringInset = "outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-secondary-color)]";

/* surfaces */
export const panel = "overflow-hidden rounded-[14px] border border-line-color bg-primary-color shadow-card";
export const card = "flex min-w-0 flex-col rounded-[14px] border border-line-color bg-primary-color px-5 pt-[18px] pb-5 shadow-card max-md:p-4";
export const cardTitle = "m-0 text-[15px] leading-[1.35] font-semibold tracking-[-0.01em]";
export const cardSub = "mt-[3px] mb-[14px] text-[13px] text-lighter-color";

/* popover menus: the surface is POP_CLASS, these are the rows */
export const opt =
  "flex h-[34px] w-full cursor-pointer items-center gap-2 rounded-[7px] [border:0] bg-transparent px-2.5 text-left text-[14px] whitespace-nowrap text-inherit outline-none hover:bg-highlight-color data-highlighted:bg-highlight-color data-[active=true]:bg-highlight-color data-[selected=true]:font-medium data-[selected=true]:text-secondary-color aria-selected:font-medium aria-selected:text-secondary-color";
export const optDanger = "text-error-color";
export const optRight = "ml-auto text-[12.5px] text-lighter-color";
export const popSep = "my-1 h-px bg-line-color";

/* small buttons */
export const linkbtn =
  "inline-flex cursor-pointer items-center gap-1 rounded-[4px] [border:0] bg-transparent p-0 text-[13px] font-medium whitespace-nowrap text-secondary-color outline-none hover:underline hover:decoration-[rgb(19_78_74/.35)] hover:underline-offset-[3px] focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)]";
export const ibtn =
  "inline-grid size-[30px] flex-none cursor-pointer place-items-center rounded-[6px] [border:0] bg-transparent text-lighter-color outline-none hover:bg-highlight-color hover:text-base-color aria-expanded:bg-highlight-color aria-expanded:text-base-color focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)] disabled:cursor-not-allowed disabled:opacity-35";
export const ibtnDanger = "hover:bg-tint-error hover:text-error-color";
/* 44px tap target in the phone top bar */
export const tap = "grid size-11 flex-none cursor-pointer place-items-center rounded-[8px] [border:0] bg-transparent text-base-color hover:bg-white/40";

/* spinner (buttons, toasts, loading rows) */
export const spin = "inline-block size-3.5 flex-none animate-dt-spin rounded-full border-2 border-current border-r-transparent";

/* skeleton block */
export const sk = "block max-w-full animate-shimmer rounded-[4px] bg-[linear-gradient(90deg,#efece4_0%,#f6f4ef_45%,#efece4_90%)] bg-size-[220%_100%]";

/* forms */
export const form = "grid gap-4";
export const form2 = "grid grid-cols-2 gap-4 max-md:grid-cols-1";
export const field = "grid min-w-0 [align-content:start] gap-1.5";
export const fieldLabel = "flex justify-between gap-2 text-[13px] font-medium text-base-color";
export const hint = "text-[12.5px] text-lighter-color";
export const err = "flex items-center gap-1.5 text-[12.5px] text-error-color";

/* filter trigger button (toolbar, filter sheet, range on phones) */
export const fsel =
  "inline-flex h-9 cursor-pointer items-center gap-2 rounded-dt border border-line-strong bg-primary-color pr-[9px] pl-3 text-[14px] whitespace-nowrap text-base-color outline-none transition-[border-color,background] duration-[120ms] ease-out-dt aria-expanded:border-secondary-color aria-expanded:shadow-[0_0_0_3px_rgb(19_78_74/.16)] focus-visible:border-secondary-color focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.16)] max-md:h-11";
export const fselIdle = "hover:border-[#bdb8aa]! hover:bg-input-color";
export const fselSet = "border-secondary-color bg-secondary-soft text-secondary-color";
export const fselLabel = "text-lighter-color";
export const fselLabelSet = "text-secondary-color opacity-80";

/* toolbar divider */
export const tbSep = "mx-0.5 h-5 w-px flex-none bg-line-color";

/* keyboard hint */
export const kbd = "rounded-[4px] border border-b-2 border-line-strong bg-input-color px-[5px] font-mono text-[11px] leading-[18px] text-lighter-color";

/* notices inside dialogs and the login form */
export const notice = "flex items-start gap-2.5 rounded-dt px-3 py-2.5 text-[13.5px] [&_b]:font-medium [&_svg]:mt-px [&_svg]:flex-none";
export const noticeTone = {
  warn: "bg-tint-warning text-[#5e3d06]",
  err: "bg-tint-error text-[#7c2806]",
  info: "bg-secondary-soft text-secondary-color",
} as const;

/* person cell: avatar + name + sub line (tables, cards) */
export const person = "flex items-center gap-2.5";
export const personName = "block max-w-[220px] overflow-hidden font-medium text-ellipsis text-base-color";
export const personLink = "underline decoration-transparent underline-offset-[3px] transition-[text-decoration-color] duration-[120ms] ease-out-dt hover:decoration-current";
export const personSub = "block max-w-[220px] overflow-hidden text-[12.5px] text-ellipsis text-lighter-color";
export const dlink = "font-medium text-secondary-color hover:underline hover:underline-offset-[3px]";
export const trunc = "block max-w-[200px] overflow-hidden text-ellipsis";

/* phone list cards */
export const mcards = "grid gap-2.5";
export const mpager = "grid justify-items-center gap-2 pt-0.5 pb-2 text-[13px] text-lighter-color";

/* toggle button in the phone filter sheet */
export const tgl =
  "inline-flex h-10 cursor-pointer items-center rounded-[8px] border border-line-strong bg-white px-2.5 outline-none aria-pressed:border-secondary-color aria-pressed:bg-secondary-soft focus-visible:shadow-[0_0_0_3px_rgb(19_78_74/.28)]";
export const tglCrit = "aria-pressed:border-error-color aria-pressed:bg-tint-error";
