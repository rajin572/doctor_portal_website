"use client";

import { useEffect, useMemo } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ReusableModal from "@/components/ui/CustomUi/ReuseableModal";
import ReusableSheet from "@/components/ui/CustomUi/ReuseableSheet";
import { FormDatePicker, FormInput, FormSelect, FormTextarea } from "@/components/ui/CustomUi/ReuseForm/Form";
import DoctorSelect from "@/features/doctors/components/DoctorSelect";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { flashRow } from "@/hooks/useFlash";
import { CONDITIONS, CONDITION_META, GENDERS, GENDER_META } from "@/constants/patient";
import { ageFromDob, formatDate } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { patientCreateSchema, patientFormSchema, type PatientFormValues } from "../schema";
import { createPatient, updatePatient } from "../actions/patient.actions";
import { addPatientToDoctor } from "@/features/doctors/actions/doctor.actions";
import type { IErrorSource, IPatient } from "@/types";
import { form, form2 } from "@/styles/ui";

export type PatientFormMode = "create" | "edit" | "assign";

interface PatientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: PatientFormMode;
  patient?: IPatient | null;
  /** Adding from a doctor's page: doctor is fixed and shown locked. */
  lockedDoctor?: { _id: string; name: string; specialization: string };
}

const today = () => new Date().toISOString().slice(0, 10);

const toValues = (p?: IPatient | null): PatientFormValues => ({
  name: p?.name ?? "",
  dateOfBirth: p?.dateOfBirth?.slice(0, 10) ?? "",
  gender: (p?.gender ?? "") as PatientFormValues["gender"],
  phone: p?.phone ?? "",
  email: p?.email ?? "",
  condition: (p?.condition ?? "") as PatientFormValues["condition"],
  admissionDate: p?.admissionDate?.slice(0, 10) ?? today(),
  diagnosis: p?.diagnosis ?? "",
  doctor: p?.doctor?._id ?? "",
  notes: p?.notes ?? "",
});

const GENDER_OPTIONS = GENDERS.map((g) => ({ value: g, label: GENDER_META[g].label }));
const CONDITION_OPTIONS = CONDITIONS.map((c) => ({ value: c, label: CONDITION_META[c].label }));

/** One form for adding (modal), editing (side sheet) and assigning a doctor (sheet, doctor field first). */
export default function PatientForm({ open, onOpenChange, mode, patient, lockedDoctor }: PatientFormProps) {
  const router = useRouter();
  const isEdit = mode !== "create";
  const defaults = useMemo(() => toValues(patient), [patient]);
  const { control, handleSubmit, reset, setError, formState } = useForm<PatientFormValues>({
    resolver: zodResolver(mode === "create" && !lockedDoctor ? patientCreateSchema : patientFormSchema),
    defaultValues: defaults,
  });

  useEffect(() => {
    if (open) reset(defaults);
  }, [open, defaults, reset]);

  const applyErrors = (sources?: IErrorSource[]) =>
    sources?.forEach((s) => s.path && setError(s.path as FieldPath<PatientFormValues>, { message: s.message }, { shouldFocus: true }));

  const onSubmit = async (values: PatientFormValues) => {
    if (mode === "create") {
      const res = lockedDoctor
        ? await tryCatchWrapper(addPatientToDoctor, { params: { id: lockedDoctor._id }, body: values }, { toastLoadingMessage: `Adding ${values.name}…` })
        : await tryCatchWrapper(createPatient, { body: values }, { toastLoadingMessage: `Adding ${values.name}…` });
      if (res.success) {
        onOpenChange(false);
        const id = (res.data as IPatient | undefined)?._id;
        if (id) setTimeout(() => flashRow(id), 400);
      } else applyErrors(res.errorSources as IErrorSource[] | undefined);
      return;
    }
    if (!patient) return;
    const dirty = formState.dirtyFields;
    const changed = Object.fromEntries(Object.entries(values).filter(([k]) => dirty[k as keyof PatientFormValues])) as Partial<PatientFormValues>;
    if (!Object.keys(changed).length) return onOpenChange(false);
    const conditionNote =
      changed.condition && changed.condition !== patient.condition ? `Condition: ${CONDITION_META[patient.condition].label} → ${CONDITION_META[changed.condition].label}` : undefined;
    const res = await tryCatchWrapper(
      updatePatient,
      { params: { id: patient._id, previousDoctor: patient.doctor?._id ?? null }, body: changed },
      {
        toastLoadingMessage: `Saving ${patient.name}…`,
        toastSuccessMessage: mode === "assign" ? `${patient.name} assigned` : `${patient.name} updated`,
        toastSuccessDescription: conditionNote,
      }
    );
    if (res.success) {
      onOpenChange(false);
      setTimeout(() => flashRow(patient._id), 400);
      router.refresh();
    } else applyErrors(res.errorSources as IErrorSource[] | undefined);
  };

  const saving = formState.isSubmitting;
  const doctorValue = useWatch({ control, name: "doctor" });
  const selectedLabel = patient?.doctor ? `${doctorName(patient.doctor.name)}, ${patient.doctor.specialization}` : undefined;

  const doctorField = lockedDoctor ? (
    <FormSelect control={control} name="doctor" label="Doctor" options={[]} locked lockedLabel={`${doctorName(lockedDoctor.name)}, ${lockedDoctor.specialization}`} hint="Added from this doctor's page." />
  ) : (
    <DoctorSelect
      control={control}
      name="doctor"
      selectedLabel={selectedLabel}
      allowUnassigned={mode === "edit"}
      autoOpen={mode === "assign"}
      hint={mode === "assign" ? "Pick the doctor who will take over this patient." : mode === "edit" ? 'Choose "Unassigned" to remove the doctor.' : undefined}
    />
  );

  const fields = (
    <form id="patient-form" className={form} noValidate onSubmit={handleSubmit(onSubmit)}>
      {mode === "assign" && doctorField}
      <div className={form2}>
        <FormInput control={control} name="name" label="Full name" placeholder="e.g. Rina Akter" autoFocus={mode === "create"} disabled={saving} />
        <FormDatePicker control={control} name="dateOfBirth" label="Date of birth" placeholder="DD Mon YYYY" disabled={saving} />
        <FormSelect control={control} name="gender" label="Gender" options={GENDER_OPTIONS} placeholder="Select" disabled={saving} />
        <FormInput control={control} name="phone" label="Phone" placeholder="+880 1XXX XXX XXX" mono type="tel" disabled={saving} />
      </div>
      <FormInput control={control} name="email" label="Email" optional placeholder="name@example.com" type="email" disabled={saving} />
      <div className={form2}>
        <FormSelect control={control} name="condition" label="Condition" options={CONDITION_OPTIONS} placeholder="Select" disabled={saving} />
        <FormDatePicker control={control} name="admissionDate" label="Admission date" disabled={saving} />
      </div>
      <FormInput control={control} name="diagnosis" label="Diagnosis" placeholder="e.g. Community-acquired pneumonia" disabled={saving} />
      {mode !== "assign" && doctorField}
      <FormTextarea control={control} name="notes" label="Notes" optional placeholder="Anything the next doctor should know" disabled={saving} />
    </form>
  );

  const footer = (
    <>
      <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
      <Button type="submit" form="patient-form" loading={saving} loadingText="Saving…" disabled={mode === "assign" && !doctorValue}>
        {mode === "create" ? "Add patient" : mode === "assign" ? "Assign doctor" : "Save changes"}
      </Button>
    </>
  );

  if (isEdit && patient) {
    const title = mode === "assign" ? `Assign ${patient.name}` : `Edit ${patient.name}`;
    const description =
      mode === "assign"
        ? `${ageFromDob(patient.dateOfBirth)}, ${GENDER_META[patient.gender].label.toLowerCase()}. ${patient.diagnosis}, admitted ${formatDate(patient.admissionDate)}.`
        : "Changes apply everywhere this patient appears.";
    return (
      <ReusableSheet open={open} onOpenChange={onOpenChange} title={title} description={description} footer={footer} locked={saving}>
        {fields}
      </ReusableSheet>
    );
  }

  return (
    <ReusableModal
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title="Add patient"
      description={lockedDoctor ? `Admitted under ${doctorName(lockedDoctor.name)}.` : "All fields are required unless marked optional."}
      footer={footer}
      locked={saving}
    >
      {fields}
    </ReusableModal>
  );
}
