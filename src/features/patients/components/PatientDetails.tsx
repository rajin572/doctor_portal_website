"use client";

import Link from "next/link";
import { Pencil, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableSheet from "@/components/ui/CustomUi/ReuseableSheet";
import { ConditionTag, UnassignedTag } from "@/components/ui/CustomUi/ReuseTag";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob, formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import type { IPatient } from "@/types";

interface PatientDetailsProps {
  patient: IPatient;
  onClose: () => void;
  onEdit?: (p: IPatient) => void;
  onAssign?: (p: IPatient) => void;
}

/** Read-only view of one patient, including the notes that the table has no room for. */
export default function PatientDetails({ patient: p, onClose, onEdit, onAssign }: PatientDetailsProps) {
  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>Close</Button>
      {onEdit && (
        <Button onClick={() => onEdit(p)}>
          <Pencil size={15} aria-hidden="true" />
          Edit details
        </Button>
      )}
    </>
  );

  return (
    <ReusableSheet open onOpenChange={(o) => !o && onClose()} title={p.name} description={`${ageFromDob(p.dateOfBirth)} years, ${GENDER_META[p.gender].label.toLowerCase()}`} footer={footer}>
      <div className="pd">
        <div className="pd-top">
          <ConditionTag condition={p.condition} />
          <span className="muted">Admitted <span className="mono">{formatDate(p.admissionDate)}</span></span>
        </div>

        <dl className="pd-grid">
          <div className="wide">
            <dt>Diagnosis</dt>
            <dd>{p.diagnosis}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd className="mono">{p.phone}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{p.email ?? <span className="muted">Not added</span>}</dd>
          </div>
          <div>
            <dt>Date of birth</dt>
            <dd className="mono">{formatDate(p.dateOfBirth)}</dd>
          </div>
          <div>
            <dt>Doctor</dt>
            <dd>
              {p.doctor ? (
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
              )}
              {p.doctor && <span className="sub-line">{p.doctor.specialization}</span>}
            </dd>
          </div>
        </dl>

        <section className="pd-notes" aria-labelledby="pd-notes-h">
          <h3 id="pd-notes-h">Notes</h3>
          {p.notes ? <p>{p.notes}</p> : <p className="muted">No notes added for this patient.</p>}
        </section>
      </div>
    </ReusableSheet>
  );
}
