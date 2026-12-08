import "server-only";
import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { readOrRedirect } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import type { IDoctor, IPatient } from "@/types";
import type { PatientListParams } from "../schema";

export const getPatients = async (params: PatientListParams) => {
  const tz = (await cookies()).get("tz")?.value ?? "UTC";
  return readOrRedirect(await fetchWithAuth<IPatient[]>("/patients", { query: { ...params, tz }, tags: [TagTypes.patients] }));
};

/** Name of the doctor in the ?doctor= filter, for the trigger label and chips. */
export const getDoctorName = async (id?: string) => {
  if (!id || id === "unassigned") return undefined;
  const res = await fetchWithAuth<IDoctor>(`/doctors/${id}`, { tags: [TagTypes.doctor(id)] });
  return res.success ? res.data.name : undefined;
};
