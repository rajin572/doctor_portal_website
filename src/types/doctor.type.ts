import type { TSpecialization } from "@/constants/specializations";
import type { TCondition } from "@/constants/patient";

export interface IDoctor {
  _id: string;
  name: string;
  specialization: TSpecialization;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface IDoctorListItem extends IDoctor {
  patientCount: number;
  criticalCount: number;
}

export type TConditionCounts = Record<TCondition, number>;

export interface IDoctorDetail extends IDoctorListItem {
  conditionCounts: TConditionCounts;
}

export interface IDoctorFilterOptions {
  specializations: TSpecialization[];
  hospitals: string[];
}

export interface IDoctorOption {
  _id: string;
  name: string;
  specialization: TSpecialization;
  patientCount: number;
}

export interface IDeletePreview {
  doctor: IDoctor;
  patientCount: number;
  criticalCount: number;
  patients: { _id: string; name: string; dateOfBirth: string; gender: string; condition: TCondition }[];
}

export interface IDoctorInput {
  name: string;
  specialization: TSpecialization;
  hospital: string;
  phone: string;
  email: string;
}
