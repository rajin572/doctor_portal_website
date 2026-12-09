"use client";

import Link from "next/link";
import { Pencil, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableSheet from "@/components/ui/CustomUi/ReuseableSheet";
import { ConditionTag, UnassignedTag } from "@/components/ui/CustomUi/ReuseTag";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob, formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { dlink, linkbtn, mono } from "@/styles/ui";
import type { IPatient } from "@/types";

interface PatientDetailsProps {
  patient: IPatient;
  onClose: () => void;
  onEdit?: (p: IPatient) => void;
  onAssign?: (p: IPatient) => void;
}

const NOTES = "m-0 text-[14px] leading-[1.55] whitespace-pre-wrap [overflow-wrap:anywhere]";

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
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-[13px]">
          <ConditionTag condition={p.condition} />
          <span className="text-lighter-color">Admitted <span className={mono}>{formatDate(p.admissionDate)}</span></span>
        </div>

        <dl className="m-0 grid grid-cols-[1fr_1fr] gap-x-5 gap-y-4 [&_dd]:m-0 [&_dd]:text-[14px] [&_dd]:[overflow-wrap:anywhere] [&_dt]:mb-[3px] [&_dt]:text-[12px] [&_dt]:text-lighter-color [&>div]:min-w-0">
          <div className="col-[1/-1]">
            <dt>Diagnosis</dt>
            <dd>{p.diagnosis}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd className={mono}>{p.phone}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{p.email ?? <span className="text-lighter-color">Not added</span>}</dd>
          </div>
          <div>
            <dt>Date of birth</dt>
            <dd className={mono}>{formatDate(p.dateOfBirth)}</dd>
          </div>
          <div>
            <dt>Doctor</dt>
            <dd>
              {p.doctor ? (
                <Link href={`/doctors/${p.doctor._id}`} className={dlink}>{doctorName(p.doctor.name)}</Link>
              ) : (
                <span className="inline-flex items-center gap-2.5">
                  <UnassignedTag />
                  {onAssign && (
                    <button type="button" className={linkbtn} onClick={() => onAssign(p)}>
                      <UserPlus size={14} aria-hidden="true" />
                      Assign
                    </button>
                  )}
                </span>
              )}
              {p.doctor && <span className="mt-0.5 block text-[12.5px] text-lighter-color">{p.doctor.specialization}</span>}
            </dd>
          </div>
        </dl>

        <section className="border-t border-line-color pt-4" aria-labelledby="pd-notes-h">
          <h3 id="pd-notes-h" className="mt-0 mb-2 text-[12px] font-medium text-lighter-color">Notes</h3>
          {p.notes ? <p className={NOTES}>{p.notes}</p> : <p className={`${NOTES} text-lighter-color`}>No notes added for this patient.</p>}
        </section>
      </div>
    </ReusableSheet>
  );
}
