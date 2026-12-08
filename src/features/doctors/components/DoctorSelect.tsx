"use client";

import { useCallback } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";
import { FormCombobox, type ComboOption } from "@/components/ui/CustomUi/ReuseForm/Form";
import { searchDoctors } from "../actions/doctor.actions";
import { doctorName } from "@/utils/getAvatar";
import type { IDoctorListItem } from "@/types";

export const toDoctorOption = (d: Pick<IDoctorListItem, "_id" | "name" | "specialization">): ComboOption => ({ value: d._id, label: `${doctorName(d.name)}, ${d.specialization}`, hint: d.specialization });

/** Doctor picker for PatientForm: search by name or specialization through the searchDoctors server action. */
export default function DoctorSelect<T extends FieldValues>({
  control,
  name,
  selectedLabel,
  allowUnassigned,
  hint,
  autoOpen,
}: {
  control: Control<T>;
  name: Path<T>;
  selectedLabel?: string;
  allowUnassigned?: boolean;
  hint?: string;
  autoOpen?: boolean;
}) {
  const onSearch = useCallback(async (q: string) => {
    const res = await searchDoctors(q);
    if (!res.success) return [];
    return (res.data as IDoctorListItem[]).map((d) => ({ ...toDoctorOption(d), label: doctorName(d.name), hint: `${d.specialization}, ${d.patientCount} ${d.patientCount === 1 ? "patient" : "patients"}` }));
  }, []);

  return (
    <FormCombobox
      control={control}
      name={name}
      label="Doctor"
      placeholder="Search doctors"
      selectedLabel={selectedLabel}
      onSearch={onSearch}
      hint={hint}
      autoOpen={autoOpen}
      pinned={allowUnassigned ? [{ value: "", label: "Unassigned" }] : []}
      footer={(count, q) => (q ? `${count} ${count === 1 ? "doctor matches" : "doctors match"} “${q}”` : "Type a name or a specialization")}
    />
  );
}
