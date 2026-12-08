import type { TCondition, TGender } from "@/constants/patient";
import type { TSpecialization } from "@/constants/specializations";

export interface IPatientDoctorRef {
  _id: string;
  name: string;
  specialization: TSpecialization;
}

export interface IPatient {
  _id: string;
  name: string;
  dateOfBirth: string;
  gender: TGender;
  phone: string;
  email?: string;
  condition: TCondition;
  diagnosis: string;
  admissionDate: string;
  notes?: string;
  doctor: IPatientDoctorRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface IPatientInput {
  name: string;
  dateOfBirth: string;
  gender: TGender;
  phone: string;
  email?: string;
  condition: TCondition;
  diagnosis: string;
  admissionDate: string;
  notes?: string;
  doctor?: string | null;
}
