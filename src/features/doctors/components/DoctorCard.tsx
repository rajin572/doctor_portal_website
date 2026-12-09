"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CriticalBadge } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { MC, MC_AV, MC_F, MC_F_B, MC_FLASH, MC_H, MC_MORE, MC_T, MC_T_B, MC_T_SUB, MC_TAP, MENU_CLASS, MENU_ITEM, MENU_ITEM_DANGER } from "@/features/patients/components/PatientCard";
import { mono } from "@/styles/ui";
import { formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { cn } from "@/lib/utils";
import type { IDoctorListItem } from "@/types";

/** Phone list card: name, specialization, hospital, patient load with critical count, join date. Tap opens the doctor. */
export function DoctorCard({ d, flash, onEdit, onDelete }: { d: IDoctorListItem; flash?: boolean; onEdit: (d: IDoctorListItem) => void; onDelete: (d: IDoctorListItem) => void }) {
  const router = useRouter();
  return (
    <article className={cn(MC, MC_TAP, flash && MC_FLASH)} data-tappable="true" onClick={(e) => { if (!(e.target as HTMLElement).closest("a,button,[role=menuitem]")) router.push(`/doctors/${d._id}`); }}>
      <div className={MC_H}>
        <AvatarMonogram name={d.name} className={MC_AV} />
        <Link href={`/doctors/${d._id}`} className={MC_T}>
          <b className={MC_T_B}>{doctorName(d.name)}</b>
          <span className={MC_T_SUB}>{d.specialization}</span>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className={MC_MORE} aria-label={`Actions for ${doctorName(d.name)}`}>
            <Ellipsis size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={MENU_CLASS}>
            <DropdownMenuItem className={MENU_ITEM} style={{ height: 44 }} onClick={() => onEdit(d)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>
            <DropdownMenuItem className={cn(MENU_ITEM, MENU_ITEM_DANGER)} style={{ height: 44 }} onClick={() => onDelete(d)}><Trash2 size={16} aria-hidden="true" />Delete doctor</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="-mt-1.5 overflow-hidden pl-[52px] text-[13.5px] text-ellipsis whitespace-nowrap text-base-color">{d.hospital}</div>
      <div className={MC_F}>
        <span>
          <span><b className={cn(MC_F_B, mono)}>{d.patientCount}</b> {d.patientCount === 1 ? "patient" : "patients"}</span>
          {d.criticalCount > 0 && <CriticalBadge count={d.criticalCount} withLabel />}
        </span>
        <span>Joined <span className={mono}>{formatDate(d.createdAt)}</span></span>
      </div>
    </article>
  );
}
