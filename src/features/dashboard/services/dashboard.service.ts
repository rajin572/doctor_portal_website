import "server-only";
import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/fetchWraper";
import { readOrRedirect } from "@/lib/api/guards";
import TagTypes from "@/helpers/TagTypes";
import { DASHBOARD_RANGES, type TDashboardRange } from "@/constants/patient";
import type { IBreakdowns, IDashboardSummary, IPatientsPerDoctorItem, ITrendPoint } from "@/types";

const dayKey = (d: Date, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** ?range= → from/to (inclusive, in the viewer's time zone) and bucket size. */
export const resolveRange = async (range: TDashboardRange) => {
  const tz = (await cookies()).get("tz")?.value ?? "UTC";
  const def = DASHBOARD_RANGES.find((r) => r.value === range) ?? DASHBOARD_RANGES[1];
  const to = dayKey(new Date(), tz);
  const fromDate = new Date(`${to}T00:00:00Z`);
  if (def.value === "12m") {
    fromDate.setUTCFullYear(fromDate.getUTCFullYear() - 1);
    fromDate.setUTCDate(fromDate.getUTCDate() + 1);
  } else {
    fromDate.setUTCDate(fromDate.getUTCDate() - (def.days - 1));
  }
  return { from: fromDate.toISOString().slice(0, 10), to, tz, granularity: def.granularity, def };
};

/* The API rejects unknown query keys (filters are whitelisted), so send only what each endpoint takes. */
export const getSummary = async ({ from, to, tz }: { from: string; to: string; tz: string }) =>
  readOrRedirect(await fetchWithAuth<IDashboardSummary>("/dashboard/summary", { query: { from, to, tz }, tags: [TagTypes.dashboard] }));

export const getTrends = async ({ from, to, tz, granularity }: { from: string; to: string; tz: string; granularity: string }) =>
  readOrRedirect(await fetchWithAuth<ITrendPoint[]>("/dashboard/trends", { query: { from, to, tz, granularity }, tags: [TagTypes.dashboard] }));

export const getPatientsPerDoctor = async () =>
  readOrRedirect(await fetchWithAuth<IPatientsPerDoctorItem[]>("/dashboard/patients-per-doctor", { query: { limit: 10 }, tags: [TagTypes.dashboard] }));

export const getBreakdowns = async () => readOrRedirect(await fetchWithAuth<IBreakdowns>("/dashboard/breakdowns", { tags: [TagTypes.dashboard] }));
