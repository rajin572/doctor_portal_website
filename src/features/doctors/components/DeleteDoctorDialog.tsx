"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import ConfirmModal from "@/components/ui/CustomUi/Modal/ConfirmModal";
import { ConditionTag } from "@/components/ui/CustomUi/ReuseTag";
import { AvatarMonogram } from "@/components/ui/avatar";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { GENDER_META } from "@/constants/patient";
import { ageFromDob } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { deleteDoctor, getDoctorDeletePreview } from "../actions/doctor.actions";
import type { IDeletePreview } from "@/types";

/**
 * Delete doctor (ADR-006): fetch a preview, list the patients who will be unassigned (critical first,
 * first 10 + "N more"), then "Unassign N patients & delete". A 409 means the list changed meanwhile:
 * refresh the preview, say so, and ask again. Patients are never deleted.
 */
export default function DeleteDoctorDialog({ doctor, onClose, redirectTo }: { doctor: { _id: string; name: string } | null; onClose: () => void; redirectTo?: string }) {
  const router = useRouter();
  const [preview, setPreview] = useState<IDeletePreview | null>(null);
  const [changed, setChanged] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (id: string) => {
    const res = await getDoctorDeletePreview(id);
    if (res.success) setPreview(res.data as IDeletePreview);
    else onClose();
    return res.success ? (res.data as IDeletePreview) : null;
  }, [onClose]);

  // Mounted once per doctor (parents pass key={doctor._id}), so state starts empty.
  useEffect(() => {
    if (!doctor) return;
    let cancelled = false;
    getDoctorDeletePreview(doctor._id).then((res) => {
      if (cancelled) return;
      if (res.success) setPreview(res.data as IDeletePreview);
      else onClose();
    });
    return () => {
      cancelled = true;
    };
  }, [doctor, onClose]);

  if (!doctor) return null;
  const name = doctorName(doctor.name);
  const n = preview?.patientCount ?? 0;

  const confirm = async () => {
    setDeleting(true);
    const res = await tryCatchWrapper(
      deleteDoctor,
      { params: { id: doctor._id, unassignPatients: n > 0 } },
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
      onClose();
      if (redirectTo) router.replace(redirectTo);
      return;
    }
    if (res.status === 409) {
      const before = n;
      setPreview(null);
      const fresh = await load(doctor._id);
      if (fresh) setChanged(fresh.patientCount - before);
    }
  };

  const loading = !preview;
  const description = loading
    ? "Checking which patients are assigned to this doctor…"
    : n === 0
      ? "This doctor has no patients. The doctor's record is removed permanently; this can't be undone."
      : `${n} ${n === 1 ? "patient" : "patients"} (${preview.criticalCount} critical) will be unassigned. Their records are kept and they'll appear under Unassigned.`;

  return (
    <ConfirmModal
      open
      currentRecord={doctor}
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
        <div className="notice warn mb-3" role="status">
          <TriangleAlert size={16} aria-hidden="true" />
          <div>{Math.abs(changed)} {Math.abs(changed) === 1 ? "patient was" : "patients were"} {changed > 0 ? "added" : "removed"} while this was open. The list and the count are up to date, check them and confirm again.</div>
        </div>
      )}
      {loading ? (
        <div className="cf-list" aria-busy="true">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="cf-row">
              <span className="sk" style={{ width: 26, height: 26, borderRadius: 7 }} />
              <span className="sk" style={{ width: 140, height: 12 }} />
              <span className="sk" style={{ width: 70, height: 18, marginLeft: "auto" }} />
            </div>
          ))}
        </div>
      ) : n > 0 ? (
        <>
          <div className="cf-list">
            {preview.patients.map((p) => (
              <div key={p._id} className="cf-row">
                <AvatarMonogram name={p.name} size="sm" />
                <span className="nm">{p.name}</span>
                <span className="muted mono text-[12.5px]">{ageFromDob(p.dateOfBirth)} {GENDER_META[p.gender as keyof typeof GENDER_META]?.short}</span>
                <ConditionTag condition={p.condition} />
              </div>
            ))}
          </div>
          <p className="muted mt-2.5 mb-0 text-[13px]">
            {n > preview.patients.length ? (
              <>
                Showing the first {preview.patients.length}, critical first. <b className="font-medium text-base-color">+ {n - preview.patients.length} more {n - preview.patients.length === 1 ? "patient" : "patients"}</b>
              </>
            ) : (
              "Critical patients are listed first."
            )}
          </p>
        </>
      ) : null}
    </ConfirmModal>
  );
}
