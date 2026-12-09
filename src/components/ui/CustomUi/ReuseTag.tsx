import { cn } from "@/lib/utils";
import React, { ComponentProps } from "react";
import { CONDITION_META, type TCondition } from "@/constants/patient";

export type TagTheme = "error" | "warning" | "success" | "blue" | "purple" | "orange";

type TagProps = {
  children: React.ReactNode;
  theme?: TagTheme;
  className?: string;
} & ComponentProps<"span">;

const THEMES: Record<TagTheme, string> = {
  error: "bg-tint-error text-error-color",
  warning: "bg-tint-warning text-warning-color",
  success: "bg-tint-success text-success-color",
  blue: "bg-tint-info text-info-color",
  purple: "bg-secondary-soft text-secondary-color",
  orange: "bg-tint-warning text-warning-color",
};

/* Base tag box; the variants below override what differs. */
const TAG = "inline-flex h-[22px] items-center gap-1.5 rounded-dt-sm px-2 text-[12.5px] font-medium whitespace-nowrap";
const SR = "absolute size-px overflow-hidden [clip:rect(0_0_0_0)] whitespace-nowrap";

/** Soft status tag. Product-specific variants below (condition meter, specialization, unassigned). */
const Tag: React.FC<TagProps> = ({ children, theme = "blue", className, ...props }) => (
  <span {...props} data-slot="tag" className={cn(TAG, THEMES[theme], className)}>
    {children}
  </span>
);

/* Acuity meter bars: rising heights, filled bars take the condition colour. */
const BAR_H = ["h-1", "h-[6.5px]", "h-[9px]", "h-3"];
const BAR_H_SM = ["h-[3px]", "h-[5px]", "h-[7.5px]", "h-2.5"];
const FILL: Record<TCondition, string> = {
  stable: "bg-success-color",
  recovering: "bg-info-color",
  under_observation: "bg-warning-color",
  critical: "bg-error-color",
};

const Acuity = ({ level, condition, small = false }: { level: number; condition?: TCondition; small?: boolean }) => (
  <span className={cn("inline-flex flex-none items-end", small ? "h-2.5 gap-[1.5px]" : "h-3 gap-0.5")} aria-hidden="true">
    {[1, 2, 3, 4].map((i) => (
      <i
        key={i}
        className={cn(
          "rounded-[1px]",
          small ? "w-[2.5px] bg-current" : "w-[3px] bg-line-strong",
          (small ? BAR_H_SM : BAR_H)[i - 1],
          !small && condition && i <= level && FILL[condition]
        )}
      />
    ))}
  </span>
);

/** Condition as an acuity meter: 1 to 4 rising bars plus the plain label. Only Critical turns warm. */
export const ConditionTag = ({ condition, className }: { condition: TCondition; className?: string }) => {
  const meta = CONDITION_META[condition];
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex h-auto items-center gap-2 rounded-dt-sm p-0 text-[13px] font-medium whitespace-nowrap text-base-color",
        condition === "critical" && "font-semibold text-error-color",
        className
      )}
    >
      <Acuity level={meta.level} condition={condition} />
      {meta.label}
    </span>
  );
};

export const SpecTag = ({ children }: { children: React.ReactNode }) => (
  <span
    data-slot="tag"
    className="inline-flex h-[22px] items-center gap-1.5 rounded-[999px] bg-transparent px-[9px] text-[12.5px] font-normal whitespace-nowrap text-base-color shadow-[inset_0_0_0_1px_var(--color-line-strong)]"
  >
    {children}
  </span>
);

export const UnassignedTag = () => (
  <span
    data-slot="tag"
    className="inline-flex h-[22px] items-center gap-1.5 rounded-[999px] border border-dashed border-[#b5b0a3] bg-transparent px-2 text-[12.5px] font-normal whitespace-nowrap text-lighter-color"
  >
    Unassigned
  </span>
);

/** Critical count chip: the full acuity meter + count in soft vermilion. */
export const CriticalBadge = ({ count, withLabel = false, ghost = false }: { count: number; withLabel?: boolean; ghost?: boolean }) => (
  <span
    data-slot="critb"
    className={cn(
      "ml-2 inline-flex h-5 min-w-[38px] items-center gap-[5px] rounded-[6px] bg-tint-error pr-[7px] pl-1.5 align-middle text-[12px] leading-none font-semibold text-error-color tabular-nums",
      ghost && "invisible"
    )}
    title={ghost ? undefined : `${count} critical ${count === 1 ? "patient" : "patients"}`}
    aria-hidden={ghost || undefined}
  >
    <Acuity level={4} small />
    {count}
    {withLabel ? " critical" : <span className={SR}> critical</span>}
  </span>
);

export default Tag;
