"use client";

import { useEffect, useMemo } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ReusableModal from "@/components/ui/CustomUi/ReuseableModal";
import { FormInput, FormSelect } from "@/components/ui/CustomUi/ReuseForm/Form";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { flashRow } from "@/hooks/useFlash";
import { SPECIALIZATIONS } from "@/constants/specializations";
import { doctorName } from "@/utils/getAvatar";
import { doctorFormSchema, type DoctorFormValues } from "../schema";
import { createDoctor, updateDoctor } from "../actions/doctor.actions";
import type { IDoctor, IErrorSource } from "@/types";
import { form, form2 } from "@/styles/ui";

const SPEC_OPTIONS = SPECIALIZATIONS.map((s) => ({ value: s, label: s }));

/** One form for adding and editing a doctor (modal on desktop, bottom sheet on phones). */
export default function DoctorForm({ open, onOpenChange, doctor, hospitals = [] }: { open: boolean; onOpenChange: (o: boolean) => void; doctor?: IDoctor | null; hospitals?: string[] }) {
  const router = useRouter();
  const edit = !!doctor;
  const defaults = useMemo<DoctorFormValues>(
    () => ({ name: doctor?.name ?? "", specialization: (doctor?.specialization ?? "") as DoctorFormValues["specialization"], hospital: doctor?.hospital ?? "", phone: doctor?.phone ?? "", email: doctor?.email ?? "" }),
    [doctor]
  );
  const { control, handleSubmit, reset, setError, formState } = useForm<DoctorFormValues>({ resolver: zodResolver(doctorFormSchema), defaultValues: defaults, mode: "onTouched" });

  useEffect(() => {
    if (open) reset(defaults);
  }, [open, defaults, reset]);

  const onSubmit = async (values: DoctorFormValues) => {
    const changed = edit ? (Object.fromEntries(Object.entries(values).filter(([k]) => formState.dirtyFields[k as keyof DoctorFormValues])) as Partial<DoctorFormValues>) : values;
    if (edit && !Object.keys(changed).length) return onOpenChange(false);
    const res = edit
      ? await tryCatchWrapper(updateDoctor, { params: { id: doctor!._id }, body: changed }, { toastLoadingMessage: "Saving changes…", toastSuccessMessage: `${doctorName(values.name)} updated` })
      : await tryCatchWrapper(createDoctor, { body: values }, {
          toastLoadingMessage: `Adding ${doctorName(values.name)}…`,
          toastSuccessMessage: `${doctorName(values.name)} added`,
        });
    if (res.success) {
      onOpenChange(false);
      const id = edit ? doctor!._id : (res.data as IDoctor | undefined)?._id;
      if (id) setTimeout(() => flashRow(id), 400);
      router.refresh();
    } else {
      (res.errorSources as IErrorSource[] | undefined)?.forEach((s) => s.path && setError(s.path as FieldPath<DoctorFormValues>, { message: s.message }, { shouldFocus: true }));
    }
  };

  const saving = formState.isSubmitting;
  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={edit ? `Edit ${doctorName(doctor!.name)}` : "Add doctor"}
      description={edit ? "Changes show everywhere this doctor appears." : "All fields are required."}
      locked={saving}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button type="submit" form="doctor-form" loading={saving} loadingText="Saving…">{edit ? "Save changes" : "Add doctor"}</Button>
        </>
      }
    >
      <form id="doctor-form" className={form} noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormInput control={control} name="name" label="Full name" placeholder="e.g. Ayesha Khan" hint={`Shown as "Dr. …" everywhere. Don't type the title.`} autoFocus disabled={saving} />
        <div className={form2}>
          <FormSelect control={control} name="specialization" label="Specialization" options={SPEC_OPTIONS} placeholder="Select a specialization" disabled={saving} />
          <FormInput control={control} name="hospital" label="Hospital" placeholder="e.g. Gulshan Heart Institute" list="hospital-options" autoComplete="off" disabled={saving} />
        </div>
        <datalist id="hospital-options">
          {hospitals.map((h) => (
            <option key={h} value={h} />
          ))}
        </datalist>
        <div className={form2}>
          <FormInput control={control} name="phone" label="Phone" placeholder="+880 1XXX XXX XXX" mono type="tel" disabled={saving} />
          <FormInput control={control} name="email" label="Email" placeholder="name@hospital.com" type="email" disabled={saving} />
        </div>
      </form>
    </ReusableModal>
  );
}
