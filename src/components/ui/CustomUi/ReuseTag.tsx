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

/** Soft status tag. Product-specific variants below (condition meter, specialization, unassigned). */
const Tag: React.FC<TagProps> = ({ children, theme = "blue", className, ...props }) => (
  <span {...props} className={cn("tag", THEMES[theme], className)}>
    {children}
  </span>
);

const Acuity = ({ level }: { level: number }) => (
  <span className="acu" aria-hidden="true">
    {[1, 2, 3, 4].map((i) => (
      <i key={i} className={i <= level ? "f" : undefined} />
    ))}
  </span>
);

/** Condition as an acuity meter: 1 to 4 rising bars plus the plain label. Only Critical turns warm. */
export const ConditionTag = ({ condition, className }: { condition: TCondition; className?: string }) => {
  const meta = CONDITION_META[condition];
  return (
    <span className={cn("tag cond", condition, className)}>
      <Acuity level={meta.level} />
      {meta.label}
    </span>
  );
};

export const SpecTag = ({ children }: { children: React.ReactNode }) => <span className="tag spec">{children}</span>;

export const UnassignedTag = () => <span className="tag unassigned">Unassigned</span>;

/** Critical count chip: the full acuity meter + count in soft vermilion. */
export const CriticalBadge = ({ count, withLabel = false, ghost = false }: { count: number; withLabel?: boolean; ghost?: boolean }) => (
  <span className={cn("critb", ghost && "ghost")} title={ghost ? undefined : `${count} critical ${count === 1 ? "patient" : "patients"}`} aria-hidden={ghost || undefined}>
    <Acuity level={4} />
    {count}
    {withLabel ? " critical" : <span className="sr"> critical</span>}
  </span>
);

export default Tag;
