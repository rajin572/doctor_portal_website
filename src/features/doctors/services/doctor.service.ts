import "server-only";
import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { readOrThrow } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import type { IDashboardSummary, IDeletePreview, IDoctorDetail, IDoctorFilterOptions, IDoctorListItem, IPatient } from "@/types";
import type { DoctorListParams } from "../schema";
import type { PatientListParams } from "@/features/patients/schema";

const tz = async () => (await cookies()).get("tz")?.value ?? "UTC";

export const getDoctors = async (params: DoctorListParams) =>
  readOrThrow(await fetchWithAuth<IDoctorListItem[]>("/doctors", { query: { ...params, tz: await tz() }, tags: [TagTypes.doctors] }));

export const getDoctor = async (id: string) =>
  readOrThrow(await fetchWithAuth<IDoctorDetail>(`/doctors/${id}`, { tags: [TagTypes.doctor(id)] }), { notFoundOn404: true });

export const getDoctorPatients = async (id: string, params: PatientListParams) => {
  const { doctor: _doctor, ...rest } = params;
  void _doctor;
  return readOrThrow(await fetchWithAuth<IPatient[]>(`/doctors/${id}/patients`, { query: { ...rest, tz: await tz() }, tags: [TagTypes.doctor(id), TagTypes.patients] }));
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
  const res = await fetchWithAuth<IDeletePreview>(`/doctors/${id}/delete-preview`);
  if (res.status === 404) return null; // the doctor no longer exists
  return readOrThrow(res).data;
};

/** Totals for page headers (same request as the dashboard summary). */
export const getSummaryTotals = async () =>
  readOrThrow(await fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] })).data;

export const getDoctorFilterOptions = async () =>
  readOrThrow(await fetchWithAuth<IDoctorFilterOptions>("/doctors/filter-options", { tags: [TagTypes.filterOptions] }));
