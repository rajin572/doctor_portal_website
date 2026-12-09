"use client";

import Link from "next/link";
import { Eye, Pencil, StickyNote, Trash2, UserMinus, UserPlus, ArrowDown } from "lucide-react";
import type { Column } from "@/components/ui/CustomUi/ReuseableTable";
import { ConditionTag, UnassignedTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob, formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import type { IPatient } from "@/types";

interface PatientColumnOptions {
  withDoctor: boolean;
  onView?: (p: IPatient) => void;
  onEdit?: (p: IPatient) => void;
  onDelete?: (p: IPatient) => void;
  onAssign?: (p: IPatient) => void;
  /** Doctor page: the only row action is "Remove from doctor". */
  onRemove?: (p: IPatient) => void;
  removeLabel?: string;
}

/** Patients table columns (features/patients/columns.tsx); the doctor column is dropped on the doctor page. */
export const patientColumns = ({ withDoctor, onView, onEdit, onDelete, onAssign, onRemove, removeLabel }: PatientColumnOptions): Column<IPatient>[] => [
  {
    header: "Patient",
    render: (_, p) => (
      <div className="person">
        <AvatarMonogram name={p.name} />
        <div>
          <span className="nm">{p.name}{p.notes && <StickyNote size={13} className="pd-note-ic" aria-label="Has notes" />}</span>
          <span className="sub">{p.email ? p.email : <span className="mono text-[12px]">{p.phone}</span>}</span>
        </div>
      </div>
    ),
  },
  {
    header: "Age",
    cellClassName: "mono",
    render: (_, p) => (
      <>
        {ageFromDob(p.dateOfBirth)} <span className="muted">{GENDER_META[p.gender].short}</span>
      </>
    ),
  },
  { header: "Condition", render: (_, p) => <ConditionTag condition={p.condition} /> },
  { header: "Diagnosis", render: (_, p) => <span className="trunc" title={p.diagnosis}>{p.diagnosis}</span> },
  ...(withDoctor
    ? [
        {
          header: "Doctor",
          render: (_: unknown, p: IPatient) =>
            p.doctor ? (
              <Link href={`/doctors/${p.doctor._id}`} className="dlink">{doctorName(p.doctor.name)}</Link>
            ) : (
              <span className="inline-flex items-center gap-2.5">
                <UnassignedTag />
                {onAssign && (
                  <button type="button" className="linkbtn" onClick={() => onAssign(p)}>
                    <UserPlus size={14} aria-hidden="true" />
                    Assign
                  </button>
                )}
              </span>
            ),
        } satisfies Column<IPatient>,
      ]
    : []),
  {
    header: (
      <span className="sort">
        Admitted <ArrowDown size={12} aria-hidden="true" />
      </span>
    ),
    cellClassName: "mono",
    render: (_, p) => formatDate(p.admissionDate),
  },
  {
    header: <span className="sr">Actions</span>,
    align: "right",
    width: (onRemove ? 60 : 84) + (onView ? 30 : 0),
    render: (_, p) => (
      <div className="acts">
        {onView && (
          <button type="button" className="ibtn" aria-label={`View ${p.name}`} title="View details" onClick={() => onView(p)}>
            <Eye size={15} aria-hidden="true" />
          </button>
        )}
        {onRemove ? (
          <button type="button" className="ibtn" aria-label={`Remove ${p.name} from ${removeLabel ?? "this doctor"}`} title={`Remove from ${removeLabel ?? "this doctor"}`} onClick={() => onRemove(p)}>
            <UserMinus size={15} aria-hidden="true" />
          </button>
        ) : (
          <>
            {onEdit && (
              <button type="button" className="ibtn" aria-label={`Edit ${p.name}`} title="Edit" onClick={() => onEdit(p)}>
                <Pencil size={15} aria-hidden="true" />
              </button>
            )}
            {onDelete && (
              <button type="button" className="ibtn danger" aria-label={`Delete ${p.name}`} title="Delete" onClick={() => onDelete(p)}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </div>
    ),
  },
];
