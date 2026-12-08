import type { TCondition } from "@/constants/patient";
import type { TSpecialization } from "@/constants/specializations";

export interface IRangeCount {
  current: number;
  previous: number;
  changePct: number | null;
}

export interface IDashboardSummary {
  totalDoctors: number;
  totalPatients: number;
  totalHospitals: number;
  criticalPatients: number;
  unassignedPatients: number;
  avgPatientsPerDoctor: number;
  newPatients: IRangeCount;
  newDoctors: IRangeCount;
}

export interface ITrendPoint {
  period: string;
  patients: number;
  doctors: number;
  /** Admissions in the matching bucket of the previous period; null when there is no earlier data. */
  previousPatients: number | null;
}

export interface IPatientsPerDoctorItem {
  doctorId: string;
  name: string;
  specialization: TSpecialization;
  count: number;
}

export interface IBreakdowns {
  byCondition: { condition: TCondition; count: number }[];
  bySpecialization: { specialization: TSpecialization; count: number }[];
}
