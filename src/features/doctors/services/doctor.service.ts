import "server-only";
import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { readOrRedirect } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import type { IDoctorDetail, IDoctorFilterOptions, IDoctorListItem, IPatient } from "@/types";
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

export const getDoctorFilterOptions = async () =>
  readOrRedirect(await fetchWithAuth<IDoctorFilterOptions>("/doctors/filter-options", { tags: [TagTypes.filterOptions] }));
