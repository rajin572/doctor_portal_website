import "server-only";
import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { readOrRedirect } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import type { IDeletePreview, IDoctorDetail, IDoctorFilterOptions, IDoctorListItem, IPatient } from "@/types";
import type { DoctorListParams } from "../schema";
import type { PatientListParams } from "@/features/patients/schema";

const tz = async () => (await cookies()).get("tz")?.value ?? "UTC";

export const getDoctors = async (params: DoctorListParams) =>
  readOrRedirect(await fetchWithAuth<IDoctorListItem[]>("/doctors", { query: { ...params, tz: await tz() }, tags: [TagTypes.doctors] }));

export const getDoctor = async (id: string) =>
  readOrRedirect(await fetchWithAuth<IDoctorDetail>(`/doctors/${id}`, { tags: [TagTypes.doctor(id)] }), { notFoundOn404: true });

export const getDoctorPatients = async (id: string, params: PatientListParams) => {
  const { doctor: _doctor, ...rest } = params;
  void _doctor;
  return readOrRedirect(await fetchWithAuth<IPatient[]>(`/doctors/${id}/patients`, { query: { ...rest, tz: await tz() }, tags: [TagTypes.doctor(id), TagTypes.patients] }));
};

const OBJECT_ID = /^[a-f0-9]{24}$/;

/** The id in `?delete=<id>`, if it looks like a doctor id. */
export const deleteParam = (value: string | string[] | undefined) => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && OBJECT_ID.test(v) ? v : undefined;
};

/** Delete preview for the dialog, rendered on the server when the URL has `?delete=<id>`. Never cached: it must be current. */
export const getDoctorDeletePreview = async (id: string | undefined): Promise<IDeletePreview | null> => {
  if (!id) return null;
  const res = readOrRedirect(await fetchWithAuth<IDeletePreview>(`/doctors/${id}/delete-preview`));
  return res.success ? res.data : null;
};

export const getDoctorFilterOptions = async () =>
  readOrRedirect(await fetchWithAuth<IDoctorFilterOptions>("/doctors/filter-options", { tags: [TagTypes.filterOptions] }));
