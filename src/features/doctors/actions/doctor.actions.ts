"use server";

import { refresh, updateTag } from "next/cache";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { actionResult } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import { doctorFormSchema, type DoctorFormValues } from "../schema";
import { patientFormSchema, type PatientFormValues } from "@/features/patients/schema";
import type { IDeletePreview, IDoctor, IDoctorListItem, IPatient } from "@/types";

/* Thin service layer (ADR-001): re-validate → call the API → invalidate tags → refresh the router.
   Business rules (uniqueness, ownership, unassign-on-delete) live in the API. */

const invalid = (error: { issues: { path: PropertyKey[]; message: string }[] }) => ({
  success: false as const,
  status: 400,
  message: "Check the highlighted fields.",
  errorSources: error.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
});

const touch = (...tags: string[]) => {
  tags.forEach((t) => updateTag(t));
  refresh();
};

export const createDoctor = async (req: { body?: DoctorFormValues }) => {
  const parsed = doctorFormSchema.safeParse(req.body);
  if (!parsed.success) return invalid(parsed.error);
  const res = await fetchWithAuth<IDoctor>("/doctors", { method: "POST", body: parsed.data });
  if (res.success) touch(TagTypes.doctors, TagTypes.filterOptions, TagTypes.dashboard);
  return actionResult(res);
};

export const updateDoctor = async (req: { params?: { id: string }; body?: Partial<DoctorFormValues> }) => {
  const parsed = doctorFormSchema.partial().safeParse(req.body);
  if (!parsed.success || !req.params?.id) return invalid(parsed.error ?? { issues: [] });
  const res = await fetchWithAuth<IDoctor>(`/doctors/${req.params.id}`, { method: "PATCH", body: parsed.data });
  if (res.success) touch(TagTypes.doctors, TagTypes.doctor(req.params.id), TagTypes.filterOptions, TagTypes.patients);
  return actionResult(res);
};

export const getDoctorDeletePreview = async (id: string) => actionResult(await fetchWithAuth<IDeletePreview>(`/doctors/${id}/delete-preview`));

export const deleteDoctor = async (req: { params?: { id: string; unassignPatients: boolean } }) => {
  if (!req.params?.id) return { success: false as const, status: 400, message: "Missing doctor id." };
  const res = await fetchWithAuth<{ deletedDoctorId: string; unassignedCount: number }>(`/doctors/${req.params.id}`, {
    method: "DELETE",
    query: { unassignPatients: req.params.unassignPatients ? "true" : undefined },
  });
  if (res.success) touch(TagTypes.doctors, TagTypes.doctor(req.params.id), TagTypes.patients, TagTypes.filterOptions, TagTypes.dashboard);
  return actionResult(res);
};

/** Doctor picker / filter lookup: name or specialization, 20 results. */
export const searchDoctors = async (query: string) => {
  const res = await fetchWithAuth<IDoctorListItem[]>("/doctors", { query: { searchTerm: query || undefined, limit: 20, sort: "name" } });
  return actionResult(res);
};

export const addPatientToDoctor = async (req: { params?: { id: string }; body?: PatientFormValues }) => {
  const parsed = patientFormSchema.safeParse(req.body);
  if (!parsed.success || !req.params?.id) return invalid(parsed.error ?? { issues: [] });
  const { doctor: _doctor, email, notes, ...rest } = parsed.data;
  void _doctor;
  const res = await fetchWithAuth<IPatient>(`/doctors/${req.params.id}/patients`, {
    method: "POST",
    body: { ...rest, ...(email ? { email } : {}), ...(notes ? { notes } : {}) },
  });
  if (res.success) touch(TagTypes.patients, TagTypes.doctor(req.params.id), TagTypes.doctors, TagTypes.dashboard);
  return actionResult(res);
};

/** Removes the doctor–patient link; the patient is kept as Unassigned (Q-03). */
export const removePatientFromDoctor = async (req: { params?: { id: string; patientId: string } }) => {
  if (!req.params) return { success: false as const, status: 400, message: "Missing ids." };
  const res = await fetchWithAuth<IPatient>(`/doctors/${req.params.id}/patients/${req.params.patientId}`, { method: "DELETE" });
  if (res.success) touch(TagTypes.patients, TagTypes.doctor(req.params.id), TagTypes.doctors, TagTypes.dashboard);
  return actionResult(res);
};
