import Link from "next/link";
import { formatNumber } from "@/utils/dateFormet";

/** Horizontal bars with the value at the end; rows link to the doctor when `href` is set. */
export default function HBars({ rows, muted, max }: { rows: { label: string; value: number; href?: string }[]; muted?: boolean; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <div role="list">
      {rows.map((r) => (
        <div key={r.label} className={`hb${muted ? " muted" : ""}`} role="listitem">
          {r.href ? <Link href={r.href} className="n">{r.label}</Link> : <span className="n">{r.label}</span>}
          <div className="track"><span className="bar" style={{ width: `${(r.value / top) * 100}%` }} /></div>
          <span className="v">{formatNumber(r.value)}</span>
        </div>
      ))}
    </div>
  );
}
