"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import ConfirmModal from "@/components/ui/CustomUi/Modal/ConfirmModal";
import { ConditionTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { deleteDoctor } from "../actions/doctor.actions";
import type { IDeletePreview } from "@/types";
import { cn } from "@/lib/utils";
import { mono, notice, noticeTone, sk } from "@/styles/ui";

const CF_LIST = "max-h-[264px] overflow-auto rounded-dt border border-line-color";
const CF_ROW = "flex h-11 items-center gap-2.5 border-b border-line-color px-3 text-[14px] last:border-b-0 [&_[data-slot=tag]]:ml-auto";

interface DeleteDoctorDialogProps {
  doctorId: string;
  /** Known from the list row, so the title shows before the preview arrives. */
  name?: string;
  /** Server-rendered preview for `?delete=<doctorId>` (null while the server is still rendering it). */
  preview: IDeletePreview | null;
  onClose: () => void;
  redirectTo?: string;
}

/**
 * Delete doctor (ADR-006). The page renders the preview on the server when the URL has `?delete=<id>`
 * (no client fetching): list the patients who will be unassigned (critical first, first 10 + "N more"),
 * then "Unassign N patients & delete". A 409 means the list changed meanwhile: re-render the page for a
 * fresh preview, say so, and ask again. Patients are never deleted.
 */
export default function DeleteDoctorDialog({ doctorId, name: rowName, preview: serverPreview, onClose, redirectTo }: DeleteDoctorDialogProps) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [countBefore409, setCountBefore409] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const preview = serverPreview && serverPreview.doctor._id === doctorId ? serverPreview : null;
  const name = doctorName(preview?.doctor.name ?? rowName ?? "this doctor");
  const n = preview?.patientCount ?? 0;
  const changed = countBefore409 !== null && preview && !refreshing ? preview.patientCount - countBefore409 : null;

  const confirm = async () => {
    setDeleting(true);
    const res = await tryCatchWrapper(
      deleteDoctor,
      { params: { id: doctorId, unassignPatients: n > 0 } },
      {
        toastLoadingMessage: `Deleting ${name}…`,
        toastSuccessMessage: `${name} deleted`,
        toastSuccessDescription: n ? `${n} ${n === 1 ? "patient is" : "patients are"} now unassigned.` : undefined,
        toastAction: n ? { label: "View unassigned", onClick: () => router.push("/patients?doctor=unassigned") } : undefined,
        showToast: true,
      }
    );
    setDeleting(false);
    if (res.success) {
      if (redirectTo) router.replace(redirectTo);
      else onClose();
      return;
    }
    if (res.status === 409) {
      setCountBefore409(n);
      startRefresh(() => router.refresh());
    }
  };

  const loading = !preview || refreshing;
  const description = loading
    ? "Checking which patients are assigned to this doctor…"
    : n === 0
      ? "This doctor has no patients. The doctor's record is removed permanently; this can't be undone."
      : `${n} ${n === 1 ? "patient" : "patients"} (${preview.criticalCount} critical) will be unassigned. Their records are kept and they'll appear under Unassigned.`;

  return (
    <ConfirmModal
      open
      currentRecord={doctorId}
      onCancel={onClose}
      onConfirm={confirm}
      title={`Delete ${name}?`}
      description={description}
      confirmText={loading ? "Unassign patients & delete" : n ? `Unassign ${n} ${n === 1 ? "patient" : "patients"} & delete` : "Delete doctor"}
      confirmDisabled={loading}
      loading={deleting}
      loadingText="Deleting…"
      variant="danger"
      iconPreset="delete"
      size={loading || n > 0 ? "md" : "sm"}
    >
      {changed !== null && changed !== 0 && (
        <div className={cn(notice, noticeTone.warn, "mb-3")} role="status">
          <TriangleAlert size={16} aria-hidden="true" />
          <div>{Math.abs(changed)} {Math.abs(changed) === 1 ? "patient was" : "patients were"} {changed > 0 ? "added" : "removed"} while this was open. The list and the count are up to date, check them and confirm again.</div>
        </div>
      )}
      {loading ? (
        <div className={CF_LIST} aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={CF_ROW}>
              <span className={sk} style={{ width: 26, height: 26, borderRadius: 7 }} />
              <span className={sk} style={{ width: 140, height: 12 }} />
              <span className={sk} style={{ width: 70, height: 18, marginLeft: "auto" }} />
            </div>
          ))}
        </div>
      ) : preview && n > 0 ? (
        <>
          <div className={CF_LIST}>
            {preview.patients.map((p) => (
              <Link key={p._id} href={`/patients?searchTerm=${encodeURIComponent(p.name)}`} className={cn(CF_ROW, "group text-inherit no-underline outline-none hover:bg-highlight-color focus-visible:shadow-[inset_0_0_0_2px_var(--color-secondary-color)]")} title={`Find ${p.name} in Patients`}>
                <AvatarMonogram name={p.name} size="sm" />
                <span className="overflow-hidden font-medium text-ellipsis whitespace-nowrap group-hover:underline group-hover:underline-offset-[3px]">{p.name}</span>
                <span className={cn(mono, "text-[12.5px] text-lighter-color")}>{ageFromDob(p.dateOfBirth)} {GENDER_META[p.gender as keyof typeof GENDER_META]?.short}</span>
                <ConditionTag condition={p.condition} />
              </Link>
            ))}
          </div>
          <p className="mt-2.5 mb-0 text-[13px] text-lighter-color">
            {n > preview.patients.length ? (
              <>
                Showing the first {preview.patients.length}, critical first. Click a patient to find them in Patients. <b className="font-medium text-base-color">+ {n - preview.patients.length} more {n - preview.patients.length === 1 ? "patient" : "patients"}</b>
              </>
            ) : (
              "Critical patients are listed first. Click a patient to find them in Patients."
            )}
          </p>
        </>
      ) : null}
    </ConfirmModal>
  );
}
