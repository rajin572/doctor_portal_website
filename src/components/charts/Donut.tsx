import { CONDITION_META, CONDITIONS, type TCondition } from "@/constants/patient";
import { formatNumber } from "@/utils/dateFormet";

/** Condition donut with the total in the centre and a legend with counts and percentages. */
export default function Donut({ counts, size = 148, stroke = 20 }: { counts: Record<TCondition, number>; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = CONDITIONS.reduce((s, k) => s + counts[k], 0);
  let off = 0;
  return (
    <div className="flex flex-col items-stretch gap-5">
      <div className="grid place-items-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Patients by condition: ${CONDITIONS.map((k) => `${counts[k]} ${CONDITION_META[k].label.toLowerCase()}`).join(", ")}`}>
          {total > 0 &&
            CONDITIONS.map((k) => {
              const len = (counts[k] / total) * c;
              const el = <circle key={k} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={CONDITION_META[k].color} strokeWidth={stroke} strokeDasharray={`${Math.max(len - 2, 0)} ${c}`} strokeDashoffset={-off} transform={`rotate(-90 ${size / 2} ${size / 2})`} />;
              off += len;
              return el;
            })}
          <text x={size / 2} y={size / 2 + 2} textAnchor="middle" className="font-sans text-[22px] leading-[normal] font-semibold" style={{ fill: "var(--color-base-color)", letterSpacing: "-.02em" }}>{formatNumber(total)}</text>
          <text x={size / 2} y={size / 2 + 20} textAnchor="middle" className="font-sans text-[12px] leading-[normal]" style={{ fill: "var(--color-lighter-color)" }}>patients</text>
        </svg>
      </div>
      <div className="grid flex-1 gap-2 text-[13px]">
        {[...CONDITIONS].reverse().map((k) => (
          <div key={k} className="grid grid-cols-[10px_1fr_auto_44px] items-center gap-2">
            <i className="size-2.5 rounded-[2px]" style={{ background: CONDITION_META[k].color }} />
            <span>{CONDITION_META[k].label}</span>
            <span className="text-right text-[12.5px] font-medium tabular-nums">{formatNumber(counts[k])}</span>
            <span className="text-right text-[12.5px] text-lighter-color tabular-nums">{total ? ((counts[k] / total) * 100).toFixed(1) : "0.0"}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
