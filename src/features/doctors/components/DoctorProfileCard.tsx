"use client";

import { useState } from "react";
import { useListNavigation } from "@/hooks/useListNavigation";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SpecTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import { MENU_CLASS, MENU_ITEM, MENU_ITEM_DANGER } from "@/features/patients/components/PatientCard";
import { cn } from "@/lib/utils";
import { mono, tap } from "@/styles/ui";
import { CONDITIONS_BY_SEVERITY, CONDITION_META } from "@/constants/patient";
import { formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import DoctorForm from "./DoctorForm";
import DeleteDoctorDialog from "./DeleteDoctorDialog";
import type { IDeletePreview, IDoctorDetail } from "@/types";

const ROW = "flex flex-wrap items-baseline gap-[22px] text-[13px] text-lighter-color";
const B = "mr-1 text-[15px] font-semibold text-base-color tabular-nums";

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
    ["Phone", <span key="p" className={mono}>{doctor.phone}</span>],
    ["Email", doctor.email],
    ["Joined", <span key="j" className={mono}>{formatDate(doctor.createdAt)}</span>],
  ];
  const segs = CONDITIONS_BY_SEVERITY.map((c) => [c, doctor.conditionCounts[c]] as const);

  return (
    <section
      className="relative isolate overflow-hidden rounded-dt-lg border border-line-color bg-primary-color shadow-card before:absolute before:inset-x-0 before:top-0 before:-z-1 before:h-[120px] before:bg-(image:--grad-aurora) before:opacity-75 before:content-[''] before:[mask-image:linear-gradient(#000,transparent)]"
      aria-label="Doctor profile">
      <div className="flex items-start gap-4 px-5 pt-5 pb-[18px] max-md:p-4">
        <AvatarMonogram name={doctor.name} size="lg" />
        <div className="min-w-0 flex-1 min-[1200px]:flex-none">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="m-0 font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] max-md:text-[20px]">{doctorName(doctor.name)}</h2>
            <span className="hidden md:inline"><SpecTag>{doctor.specialization}</SpecTag></span>
          </div>
          <div className="mt-1.5 md:hidden"><SpecTag>{doctor.specialization}</SpecTag></div>
          <dl className="mt-2.5 hidden flex-wrap gap-x-7 gap-y-2.5 md:flex">
            {facts.map(([k, v]) => (
              <div key={k} className="grid min-w-0 gap-y-1"><dt className="text-[12px] text-lighter-color">{k}</dt><dd className="m-0 text-[13.5px] whitespace-nowrap">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="ml-auto hidden flex-none gap-2 md:flex">
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />Edit</Button>
          <Button variant="secondary" size="sm" className="text-error-color hover:not-disabled:border-[#e7c2b0] hover:not-disabled:bg-tint-error" onClick={del.show}><Trash2 size={14} aria-hidden="true" />Delete</Button>
        </div>
      </div>
      <dl className="m-0 grid grid-cols-[76px_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-4 pb-3.5 text-[13.5px] md:hidden">
        {facts.map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-[12.5px] text-lighter-color">{k}</dt><dd className="m-0 overflow-hidden text-ellipsis whitespace-nowrap">{v}</dd></div>
        ))}
      </dl>
      <div className="grid gap-2.5 border-t border-line-color px-5 pt-3.5 pb-4">
        {doctor.patientCount ? (
          <>
            <div className={ROW}>
              <span><b className={B}>{doctor.patientCount}</b>{doctor.patientCount === 1 ? "patient" : "patients"}</span>
              {segs.map(([c, v]) => (
                <span key={c} className="inline-flex items-center gap-1.5"><i className="inline-block size-2 rounded-[2px]" style={{ background: CONDITION_META[c].color }} /><b className={B}>{v}</b>{CONDITION_META[c].label.toLowerCase()}</span>
              ))}
            </div>
            <div className="flex h-2 gap-0.5 overflow-hidden rounded-[3px] bg-primary-color" role="img" aria-label={`Condition mix: ${segs.map(([c, v]) => `${v} ${CONDITION_META[c].label.toLowerCase()}`).join(", ")}`}>
              {segs.filter(([, v]) => v).map(([c, v]) => (
                <span key={c} className="block h-full" style={{ width: `${(v / doctor.patientCount) * 100}%`, background: CONDITION_META[c].color }} />
              ))}
            </div>
          </>
        ) : (
          <div className={ROW}><span><b className={B}>0</b>patients</span><span>No patients assigned yet.</span></div>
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
        <DropdownMenuTrigger className={tap} aria-label="Doctor actions">
          <Ellipsis size={20} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={`${MENU_CLASS} min-w-[220px]`}>
          <DropdownMenuItem className={MENU_ITEM} style={{ height: 44 }} onClick={() => setEditing(true)}><Pencil size={16} aria-hidden="true" />Edit details</DropdownMenuItem>
          <DropdownMenuItem className={cn(MENU_ITEM, MENU_ITEM_DANGER)} style={{ height: 44 }} onClick={del.show}><Trash2 size={16} aria-hidden="true" />Delete doctor</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {editing && <DoctorForm open onOpenChange={setEditing} doctor={doctor} hospitals={hospitals} />}
    </>
  );
}
