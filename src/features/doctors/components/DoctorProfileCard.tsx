"use client";

import { useState } from "react";
import { useListNavigation } from "@/hooks/useListNavigation";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SpecTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { MENU_CLASS } from "@/features/patients/components/PatientCard";
import { CONDITIONS_BY_SEVERITY, CONDITION_META } from "@/constants/patient";
import { formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import DoctorForm from "./DoctorForm";
import DeleteDoctorDialog from "./DeleteDoctorDialog";
import type { IDeletePreview, IDoctorDetail } from "@/types";

/** `?delete=<id>` opens the delete dialog; the page renders its preview on the server. */
function useDeleteParam(id: string) {
  const { searchParams, setParams } = useListNavigation();
  return {
    open: searchParams.get("delete") === id,
    show: () => setParams({ delete: id }, { keepPage: true }),
    hide: () => setParams({ delete: undefined }, { keepPage: true }),
  };
}

/** Record-style profile: facts, patient mix by condition (critical first) and Edit / Delete. Hosts the delete dialog for this page. */
export function DoctorProfileCard({ doctor, hospitals, deletePreview }: { doctor: IDoctorDetail; hospitals: string[]; deletePreview: IDeletePreview | null }) {
  const [editing, setEditing] = useState(false);
  const del = useDeleteParam(doctor._id);
  const facts: [string, React.ReactNode][] = [
    ["Hospital", doctor.hospital],
    ["Phone", <span key="p" className="mono">{doctor.phone}</span>],
    ["Email", doctor.email],
    ["Joined", <span key="j" className="mono">{formatDate(doctor.createdAt)}</span>],
  ];
  const segs = CONDITIONS_BY_SEVERITY.map((c) => [c, doctor.conditionCounts[c]] as const);

  return (
    <section className="profile" aria-label="Doctor profile">
      <div className="pf-top">
        <AvatarMonogram name={doctor.name} size="lg" />
        <div className="min-w-0 flex-1 md:flex-none">
          <div className="nmline">
            <h2>{doctorName(doctor.name)}</h2>
            <span className="hidden md:inline"><SpecTag>{doctor.specialization}</SpecTag></span>
          </div>
          <div className="mt-1.5 md:hidden"><SpecTag>{doctor.specialization}</SpecTag></div>
          <dl className="pf-facts hidden md:grid">
            {facts.map(([k]) => <dt key={k}>{k}</dt>)}
            {facts.map(([k, v]) => <dd key={k}>{v}</dd>)}
          </dl>
        </div>
        <div className="acts hidden md:flex">
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />Edit</Button>
          <Button variant="secondary" size="sm" className="danger-text" onClick={del.show}><Trash2 size={14} aria-hidden="true" />Delete</Button>
        </div>
      </div>
      <dl className="pf-dl md:hidden">
        {facts.map(([k, v]) => (
          <div key={k} className="contents"><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="pf-load">
        {doctor.patientCount ? (
          <>
            <div className="row">
              <span><b>{doctor.patientCount}</b>{doctor.patientCount === 1 ? "patient" : "patients"}</span>
              {segs.map(([c, v]) => (
                <span key={c} className="k"><i style={{ background: CONDITION_META[c].color }} /><b>{v}</b>{CONDITION_META[c].label.toLowerCase()}</span>
              ))}
            </div>
            <div className="stack" role="img" aria-label={`Condition mix: ${segs.map(([c, v]) => `${v} ${CONDITION_META[c].label.toLowerCase()}`).join(", ")}`}>
              {segs.filter(([, v]) => v).map(([c, v]) => (
                <span key={c} style={{ width: `${(v / doctor.patientCount) * 100}%`, background: CONDITION_META[c].color }} />
              ))}
            </div>
          </>
        ) : (
          <div className="row"><span><b>0</b>patients</span><span>No patients assigned yet.</span></div>
        )}
      </div>
      {editing && <DoctorForm open onOpenChange={setEditing} doctor={doctor} hospitals={hospitals} />}
      {del.open && <DeleteDoctorDialog doctorId={doctor._id} name={doctor.name} preview={deletePreview} onClose={del.hide} redirectTo="/doctors" />}
    </section>
  );
}

/** Phone top bar ⋯ menu: Edit details / Delete doctor. Delete sets `?delete=<id>`; DoctorProfileCard shows the dialog. */
export function DoctorActionsMenu({ doctor, hospitals }: { doctor: IDoctorDetail; hospitals: string[] }) {
  const [editing, setEditing] = useState(false);
  const del = useDeleteParam(doctor._id);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="tap" aria-label="Doctor actions">
          <Ellipsis size={20} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={`${MENU_CLASS} min-w-[220px]`}>
          <DropdownMenuItem className="opt" style={{ height: 44 }} onClick={() => setEditing(true)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>
          <DropdownMenuItem className="opt danger" style={{ height: 44 }} onClick={del.show}><Trash2 size={16} aria-hidden="true" />Delete doctor</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {editing && <DoctorForm open onOpenChange={setEditing} doctor={doctor} hospitals={hospitals} />}
    </>
  );
}
