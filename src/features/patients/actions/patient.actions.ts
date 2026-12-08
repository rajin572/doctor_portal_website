"use server";

import { refresh, updateTag } from "next/cache";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { actionResult } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import { patientCreateSchema, patientFormSchema, type PatientFormValues } from "../schema";
import type { IPatient } from "@/types";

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

export const createPatient = async (req: { body?: PatientFormValues }) => {
  const parsed = patientCreateSchema.safeParse(req.body);
  if (!parsed.success) return invalid(parsed.error);
  const { email, notes, ...rest } = parsed.data;
  const res = await fetchWithAuth<IPatient>("/patients", { method: "POST", body: { ...rest, ...(email ? { email } : {}), ...(notes ? { notes } : {}) } });
  if (res.success) touch(TagTypes.patients, TagTypes.doctor(parsed.data.doctor), TagTypes.doctors, TagTypes.dashboard);
  return actionResult(res);
};

/** Sends only the changed fields (PATCH). `doctor: ""` means Unassigned. */
export const updatePatient = async (req: { params?: { id: string; previousDoctor?: string | null }; body?: Partial<PatientFormValues> }) => {
  const parsed = patientFormSchema.partial().safeParse(req.body);
  if (!parsed.success || !req.params?.id) return invalid(parsed.error ?? { issues: [] });
  const { doctor, email, notes, ...rest } = parsed.data;
  const body = {
    ...rest,
    ...(doctor !== undefined ? { doctor: doctor || null } : {}),
    ...(email !== undefined ? { email: email || null } : {}),
    ...(notes !== undefined ? { notes: notes || null } : {}),
  };
  const res = await fetchWithAuth<IPatient>(`/patients/${req.params.id}`, { method: "PATCH", body });
  if (res.success) {
    const tags = [TagTypes.patients, TagTypes.doctors, TagTypes.dashboard];
    if (req.params.previousDoctor) tags.push(TagTypes.doctor(req.params.previousDoctor));
    if (doctor) tags.push(TagTypes.doctor(doctor));
    touch(...tags);
  }
  return actionResult(res);
};

export const deletePatient = async (req: { params?: { id: string; doctorId?: string | null } }) => {
  if (!req.params?.id) return { success: false as const, status: 400, message: "Missing patient id." };
  const res = await fetchWithAuth<{ _id: string }>(`/patients/${req.params.id}`, { method: "DELETE" });
  if (res.success) touch(TagTypes.patients, TagTypes.doctors, TagTypes.dashboard, ...(req.params.doctorId ? [TagTypes.doctor(req.params.doctorId)] : []));
  return actionResult(res);
};
