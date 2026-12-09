import { formatNumber } from "@/utils/dateFormet";

/* Ported from design/assets/charts.js: one y-axis, light gridlines, direct end labels, one peak
   annotation, previous period as a dashed ghost, zero-filled buckets, partial last bucket dashed.
   Pure SVG, rendered on the server (no chart JS shipped to the browser). */

interface TrendChartProps {
  id: string;
  width: number;
  height?: number;
  current: number[];
  previous?: number[] | null;
  bars?: number[];
  labels: string[];
  labelIdx: number[];
  peak?: { index: number; text: string } | null;
  partialLast?: boolean;
  currentName?: string;
  previousName?: string;
  compact?: boolean;
  ariaLabel: string;
}

/* svg text: axis labels, end labels (lbl, lbl-strong) and the white halo behind the peak note */
const txt = "font-sans text-[11.5px] tabular-nums fill-lighter-color";
const lbl = "font-sans text-[12px] tabular-nums fill-lighter-color";
const lblStrong = "font-sans text-[12px] font-medium tabular-nums fill-base-color";
const halo = "[paint-order:stroke] stroke-white [stroke-width:4px] [stroke-linejoin:round]";

const niceStep = (max: number) => {
  const raw = Math.max(max, 1) / 3;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
};

export default function TrendChart({ id, width: w, height: h = 236, current, previous, bars, labels, labelIdx, peak, partialLast, currentName = "This period", previousName = "Previous period", compact, ariaLabel }: TrendChartProps) {
  const L = 30, R = compact ? 70 : 122, T = 22, B = 26;
  const N = Math.max(current.length, 2);
  const iw = w - L - R, ih = h - T - B;
  const x = (i: number) => L + (i * iw) / (N - 1);
  const maxV = Math.max(...current, ...(previous ?? [0]), ...(bars ?? [0]), 1);
  const s = niceStep(maxV);
  const top = Math.ceil((maxV * 1.12) / s) * s;
  const y = (v: number) => T + (1 - v / top) * ih;

  const grid: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += s) grid.push(v);
  const bw = Math.max(4, Math.min(16, (iw / N) * 0.5));
  const pts = (arr: number[]) => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const cp = pts(current);
  const solid = partialLast && cp.length > 1 ? cp.slice(0, -1) : cp;
  const lx = x(current.length - 1), ly = y(current[current.length - 1] ?? 0);
  let ya = ly;
  let yb = previous?.length ? y(previous[previous.length - 1]) : null;
  if (yb != null && Math.abs(ya - yb) < 30) {
    const mid = (ya + yb) / 2;
    if (ya <= yb) { ya = mid - 15; yb = mid + 15; } else { ya = mid + 15; yb = mid - 15; }
  }
  const pk = peak && current.length ? { px: x(peak.index), py: y(current[peak.index]) } : null;

  return (
    <svg className="block h-auto w-full overflow-visible" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#134e4a" stopOpacity=".16" />
          <stop offset="1" stopColor="#9fe6d8" stopOpacity="0" />
        </linearGradient>
      </defs>
      {grid.map((v) => (
        <g key={v}>
          <line x1={L} x2={w - R + 8} y1={y(v)} y2={y(v)} stroke="var(--color-line-color)" strokeWidth="1" />
          <text className={txt} x={L - 8} y={y(v) + 4} textAnchor="end">{formatNumber(v)}</text>
        </g>
      ))}
      {(bars ?? []).map((v, i) => (v > 0 ? <rect key={i} x={x(i) - bw / 2} y={y(v)} width={bw} height={y(0) - y(v)} rx="1.5" fill="var(--chart-2)" /> : null))}
      {previous?.length ? <polyline points={pts(previous).join(" ")} fill="none" stroke="var(--chart-3)" strokeWidth="1.5" strokeDasharray="4 3" /> : null}
      {solid.length > 1 && <path d={`M${x(0)},${y(0)} L${solid.join(" L")} L${x(solid.length - 1)},${y(0)} Z`} fill={`url(#${id})`} />}
      <polyline points={solid.join(" ")} fill="none" stroke="var(--chart-1)" strokeWidth="2" strokeLinejoin="round" />
      {partialLast && cp.length > 1 && <polyline points={cp.slice(-2).join(" ")} fill="none" stroke="var(--chart-1)" strokeWidth="2" strokeDasharray="3 3" />}
      {partialLast ? <circle cx={lx} cy={ly} r="3.5" fill="#fff" stroke="var(--chart-1)" strokeWidth="2" /> : <circle cx={lx} cy={ly} r="3.5" fill="var(--chart-1)" />}
      {pk && peak && (
        <g>
          <line x1={pk.px} x2={pk.px} y1={pk.py - 6} y2={pk.py - 14} stroke="var(--color-base-color)" strokeWidth="1" />
          <circle cx={pk.px} cy={pk.py} r="4" fill="#fff" stroke="var(--chart-1)" strokeWidth="2" />
          <text className={`${lblStrong} ${halo}`} x={Math.min(Math.max(pk.px, L + 60), w - R - 60)} y={pk.py - 19} textAnchor="middle">{peak.text}</text>
        </g>
      )}
      <text className={lblStrong} x={lx + 10} y={ya + 4} style={{ fill: "var(--chart-1)" }}>{currentName}</text>
      {previous?.length && yb != null ? <text className={lbl} x={lx + 10} y={yb + 4}>{compact ? "Previous" : previousName}</text> : null}
      {labelIdx.map((i) => (
        <text key={i} className={txt} x={x(i)} y={h - 6} textAnchor={i === 0 ? "start" : i === current.length - 1 ? "end" : "middle"}>{labels[i]}</text>
      ))}
    </svg>
  );
}
