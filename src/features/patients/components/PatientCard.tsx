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
import type { IPatient } from "@/types";

export const MENU_CLASS = "pop min-w-[200px] rounded-[12px] border border-line-color bg-primary-color p-1 shadow-[var(--shadow-overlay)] ring-0";

/** Phone list card (below 768px the table becomes these). Tap opens the details; ⋯ holds actions. */
export function PatientCard({ p, noDoctor, flash, onView, onEdit, onDelete, onAssign, onRemove }: { p: IPatient; noDoctor?: boolean; flash?: boolean; onView?: (p: IPatient) => void; onEdit?: (p: IPatient) => void; onDelete?: (p: IPatient) => void; onAssign?: (p: IPatient) => void; onRemove?: (p: IPatient) => void }) {
  const open = onView ? () => onView(p) : onEdit ? () => onEdit(p) : undefined;
  return (
    <article className={cn("mc", p.condition === "critical" && "crit", flash && "flash")} data-tappable={open ? "true" : undefined} onClick={(e) => { if (!(e.target as HTMLElement).closest("a,button,[role=menuitem]")) open?.(); }}>
      <div className="mc-h">
        <AvatarMonogram name={p.name} />
        <div className="mc-t">
          <b>{p.name}{p.notes && <StickyNote size={13} className="pd-note-ic" aria-label="Has notes" />}</b>
          <span>{ageFromDob(p.dateOfBirth)} years, {GENDER_META[p.gender].label.toLowerCase()}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="ibtn mc-more" aria-label={`Actions for ${p.name}`}>
            <Ellipsis size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={MENU_CLASS}>
            {onView && <DropdownMenuItem className="opt" style={{ height: 44 }} onClick={() => onView(p)}><Eye size={16} aria-hidden="true" />View details</DropdownMenuItem>}
            {onRemove ? (
              <DropdownMenuItem className="opt" style={{ height: 44 }} onClick={() => onRemove(p)}><UserMinus size={16} aria-hidden="true" />Remove from doctor</DropdownMenuItem>
            ) : (
              <>
                {onEdit && <DropdownMenuItem className="opt" style={{ height: 44 }} onClick={() => onEdit(p)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>}
                {onDelete && <DropdownMenuItem className="opt danger" style={{ height: 44 }} onClick={() => onDelete(p)}><Trash2 size={16} aria-hidden="true" />Delete patient</DropdownMenuItem>}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mc-b">
        <ConditionTag condition={p.condition} />
        <p>{p.diagnosis}</p>
      </div>
      <div className="mc-f">
        {noDoctor ? (
          <span className="mono">{p.phone}</span>
        ) : p.doctor ? (
          <Link href={`/doctors/${p.doctor._id}`} className="mc-doc"><Stethoscope size={14} aria-hidden="true" />{doctorName(p.doctor.name)}</Link>
        ) : (
          <span className="mc-un">
            <UnassignedTag />
            {onAssign && <button type="button" className="linkbtn" onClick={() => onAssign(p)}><UserPlus size={14} aria-hidden="true" />Assign</button>}
          </span>
        )}
        <span>Admitted <span className="mono">{formatShort(p.admissionDate)}</span></span>
      </div>
    </article>
  );
}
