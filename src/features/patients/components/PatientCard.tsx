"use client";

import Link from "next/link";
import { Ellipsis, Eye, Pencil, StickyNote, Stethoscope, Trash2, UserMinus, UserPlus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConditionTag, UnassignedTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob, formatShort } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { cn } from "@/lib/utils";
import { ibtn, linkbtn, mono, optDanger } from "@/styles/ui";
import { NOTE_IC } from "./columns";
import type { IPatient } from "@/types";

export const MENU_CLASS = "min-w-[200px] rounded-[12px] border border-line-color bg-primary-color p-1 shadow-[var(--shadow-overlay)] ring-0";
/* Menu rows on top of the dropdown item's own classes (those keep padding, radius, gap and type size). */
export const MENU_ITEM = "w-full border-0 bg-transparent text-left whitespace-nowrap text-inherit hover:bg-highlight-color data-highlighted:bg-highlight-color";
export const MENU_ITEM_DANGER = optDanger;

/* Phone list card parts, shared with DoctorCard. */
export const MC =
  "relative grid gap-2.5 rounded-dt-lg border border-line-color bg-primary-color px-3.5 pt-3.5 pb-3 shadow-card transition-[transform,background,opacity] duration-[120ms,120ms,160ms] ease-out-dt";
export const MC_TAP = "cursor-pointer active:bg-highlight-color active:bg-none active:transform-[scale(.985)]";
export const MC_FLASH = "animate-flash";
export const MC_H = "grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3";
export const MC_AV = "size-10 rounded-[11px] text-[16px]/none";
export const MC_T = "grid min-w-0 leading-[1.3] text-inherit";
export const MC_T_B = "overflow-hidden text-[15.5px] font-semibold text-ellipsis whitespace-nowrap";
export const MC_T_SUB = "overflow-hidden text-[13px] text-ellipsis whitespace-nowrap text-lighter-color";
export const MC_MORE = cn(ibtn, "-my-2 mr-[-8px] ml-0 size-10 rounded-[10px]");
export const MC_F =
  "flex min-h-8 items-center justify-between gap-2.5 border-t border-line-color pt-2.5 text-[13px] whitespace-nowrap text-lighter-color [&_[data-slot=critb]]:ml-0 [&>span:first-child]:inline-flex [&>span:first-child]:min-w-0 [&>span:first-child]:items-center [&>span:first-child]:gap-2.5";
export const MC_F_B = "font-semibold text-base-color";

/** Phone list card (below 768px the table becomes these). Tap opens the details; ⋯ holds actions. */
export function PatientCard({ p, noDoctor, flash, onView, onEdit, onDelete, onAssign, onRemove }: { p: IPatient; noDoctor?: boolean; flash?: boolean; onView?: (p: IPatient) => void; onEdit?: (p: IPatient) => void; onDelete?: (p: IPatient) => void; onAssign?: (p: IPatient) => void; onRemove?: (p: IPatient) => void }) {
  const open = onView ? () => onView(p) : onEdit ? () => onEdit(p) : undefined;
  return (
    <article
      className={cn(
        MC,
        p.condition === "critical" && "border-[rgb(192_38_45/.32)] bg-transparent bg-[linear-gradient(180deg,#fdf4f4,var(--color-primary-color)_55%)]",
        open && MC_TAP,
        flash && MC_FLASH
      )} data-tappable={open ? "true" : undefined} onClick={(e) => { if (!(e.target as HTMLElement).closest("a,button,[role=menuitem]")) open?.(); }}>
      <div className={MC_H}>
        <AvatarMonogram name={p.name} className={MC_AV} />
        <div className={MC_T}>
          <b className={MC_T_B}>{p.name}{p.notes && <StickyNote size={13} className={NOTE_IC} aria-label="Has notes" />}</b>
          <span className={MC_T_SUB}>{ageFromDob(p.dateOfBirth)} years, {GENDER_META[p.gender].label.toLowerCase()}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className={MC_MORE} aria-label={`Actions for ${p.name}`}>
            <Ellipsis size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={MENU_CLASS}>
            {onView && <DropdownMenuItem className={MENU_ITEM} style={{ height: 44 }} onClick={() => onView(p)}><Eye size={16} aria-hidden="true" />View details</DropdownMenuItem>}
            {onRemove ? (
              <DropdownMenuItem className={MENU_ITEM} style={{ height: 44 }} onClick={() => onRemove(p)}><UserMinus size={16} aria-hidden="true" />Remove from doctor</DropdownMenuItem>
            ) : (
              <>
                {onEdit && <DropdownMenuItem className={MENU_ITEM} style={{ height: 44 }} onClick={() => onEdit(p)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>}
                {onDelete && <DropdownMenuItem className={cn(MENU_ITEM, MENU_ITEM_DANGER)} style={{ height: 44 }} onClick={() => onDelete(p)}><Trash2 size={16} aria-hidden="true" />Delete patient</DropdownMenuItem>}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="grid gap-1.5 pl-[52px]">
        <ConditionTag condition={p.condition} />
        <p className="m-0 line-clamp-2 text-[14px] leading-[1.4]">{p.diagnosis}</p>
      </div>
      <div className={MC_F}>
        {noDoctor ? (
          <span className={mono}>{p.phone}</span>
        ) : p.doctor ? (
          <Link href={`/doctors/${p.doctor._id}`} className="inline-flex items-center gap-1.5 overflow-hidden font-medium text-ellipsis text-secondary-color"><Stethoscope size={14} aria-hidden="true" />{doctorName(p.doctor.name)}</Link>
        ) : (
          <span className="inline-flex items-center gap-2.5">
            <UnassignedTag />
            {onAssign && <button type="button" className={cn(linkbtn, "min-h-8")} onClick={() => onAssign(p)}><UserPlus size={14} aria-hidden="true" />Assign</button>}
          </span>
        )}
        <span>Admitted <span className={mono}>{formatShort(p.admissionDate)}</span></span>
      </div>
    </article>
  );
}
