import Link from "next/link";
import { formatNumber } from "@/utils/dateFormet";
import { cn } from "@/lib/utils";

const name = "overflow-hidden text-ellipsis whitespace-nowrap text-base-color";

/** Horizontal bars with the value at the end; rows link to the doctor when `href` is set. */
export default function HBars({ rows, muted, max }: { rows: { label: string; value: number; href?: string }[]; muted?: boolean; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <div role="list">
      {rows.map((r) => (
        <div key={r.label} className={cn("group grid h-[27px] grid-cols-[150px_minmax(0,1fr)_34px] items-center gap-2.5 text-[13px] max-md:grid-cols-[110px_minmax(0,1fr)_30px]", muted && "text-lighter-color")} role="listitem">
          {r.href ? <Link href={r.href} className={cn(name, "group-hover:text-secondary-color group-hover:underline group-hover:underline-offset-[3px]")}>{r.label}</Link> : <span className={name}>{r.label}</span>}
          <div className="relative h-3"><span className={cn("absolute top-0 bottom-0 left-0 rounded-[3px] transition-opacity duration-[120ms] ease-out-dt", muted ? "bg-(image:--grad-bar-soft) opacity-100" : "bg-(image:--grad-bar) opacity-90 group-hover:opacity-100")} style={{ width: `${(r.value / top) * 100}%` }} /></div>
          <span className="text-right text-[12.5px] font-medium tabular-nums">{formatNumber(r.value)}</span>
        </div>
      ))}
    </div>
  );
}
