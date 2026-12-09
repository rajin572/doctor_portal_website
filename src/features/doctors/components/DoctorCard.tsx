"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CriticalBadge } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { MENU_CLASS } from "@/features/patients/components/PatientCard";
import { formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { cn } from "@/lib/utils";
import type { IDoctorListItem } from "@/types";

/** Phone list card: name, specialization, hospital, patient load with critical count, join date. Tap opens the doctor. */
export function DoctorCard({ d, flash, onEdit, onDelete }: { d: IDoctorListItem; flash?: boolean; onEdit: (d: IDoctorListItem) => void; onDelete: (d: IDoctorListItem) => void }) {
  const router = useRouter();
  return (
    <article className={cn("mc", flash && "flash")} data-tappable="true" onClick={(e) => { if (!(e.target as HTMLElement).closest("a,button,[role=menuitem]")) router.push(`/doctors/${d._id}`); }}>
      <div className="mc-h">
        <AvatarMonogram name={d.name} />
        <Link href={`/doctors/${d._id}`} className="mc-t">
          <b>{doctorName(d.name)}</b>
          <span>{d.specialization}</span>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className="ibtn mc-more" aria-label={`Actions for ${doctorName(d.name)}`}>
            <Ellipsis size={18} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={MENU_CLASS}>
            <DropdownMenuItem className="opt" style={{ height: 44 }} onClick={() => onEdit(d)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>
            <DropdownMenuItem className="opt danger" style={{ height: 44 }} onClick={() => onDelete(d)}><Trash2 size={16} aria-hidden="true" />Delete doctor</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mc-line">{d.hospital}</div>
      <div className="mc-f">
        <span>
          <span><b className="mono">{d.patientCount}</b> {d.patientCount === 1 ? "patient" : "patients"}</span>
          {d.criticalCount > 0 && <CriticalBadge count={d.criticalCount} withLabel />}
        </span>
        <span>Joined <span className="mono">{formatDate(d.createdAt)}</span></span>
      </div>
    </article>
  );
}
