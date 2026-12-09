"use client";

import Link from "next/link";
import { ArrowDown, Pencil, Trash2 } from "lucide-react";
import { ROW_ACTS, SR, type Column } from "@/components/ui/CustomUi/ReuseableTable";
import { CriticalBadge, SpecTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { cn } from "@/lib/utils";
import { ibtn, ibtnDanger, mono, person, personLink, personName, personSub, trunc } from "@/styles/ui";
import type { IDoctorListItem } from "@/types";

/** Doctors table columns (features/doctors/columns.tsx). */
export const doctorColumns = ({ onEdit, onDelete }: { onEdit: (d: IDoctorListItem) => void; onDelete: (d: IDoctorListItem) => void }): Column<IDoctorListItem>[] => [
  {
    header: "Doctor",
    render: (_, d) => (
      <div className={person}>
        <AvatarMonogram name={d.name} />
        <div>
          <Link href={`/doctors/${d._id}`} prefetch className={cn(personName, personLink, "group-hover/row:decoration-current")}>{doctorName(d.name)}</Link>
          <span className={personSub}>{d.email}</span>
        </div>
      </div>
    ),
  },
  { header: "Specialization", render: (_, d) => <SpecTag>{d.specialization}</SpecTag> },
  { header: "Hospital", render: (_, d) => <span className={trunc} title={d.hospital}>{d.hospital}</span> },
  { header: "Phone", cellClassName: mono, render: (_, d) => d.phone },
  {
    header: "Patients",
    align: "right",
    cellClassName: "whitespace-nowrap",
    render: (_, d) => (
      <>
        <span className={mono}>{d.patientCount}</span>
        <CriticalBadge count={d.criticalCount} ghost={!d.criticalCount} />
      </>
    ),
  },
  {
    header: (
      <span className="inline-flex items-center gap-1 text-base-color">
        Joined <ArrowDown size={12} aria-hidden="true" />
      </span>
    ),
    cellClassName: mono,
    render: (_, d) => formatDate(d.createdAt),
  },
  {
    header: <span className={SR}>Actions</span>,
    align: "right",
    width: 84,
    render: (_, d) => (
      <div className={ROW_ACTS}>
        <button type="button" className={ibtn} aria-label={`Edit ${doctorName(d.name)}`} title="Edit" onClick={() => onEdit(d)}>
          <Pencil size={15} aria-hidden="true" />
        </button>
        <button type="button" className={cn(ibtn, ibtnDanger)} aria-label={`Delete ${doctorName(d.name)}`} title="Delete" onClick={() => onDelete(d)}>
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    ),
  },
];
