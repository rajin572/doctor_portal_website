import { z } from "zod";
import { CONDITIONS, GENDERS } from "@/constants/patient";

const PHONE = /^\+?[0-9\s\-()]{7,20}$/;
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const today = () => new Date().toISOString().slice(0, 10);

/** Shared by PatientForm (client) and the patient server actions. `doctor` is "" for Unassigned. */
export const patientFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the patient's name.").min(2, "Enter the patient's full name.").max(100),
  dateOfBirth: z.string().min(1, "Enter the date of birth.").pipe(date).refine((v) => v <= today(), "Date of birth can't be in the future."),
  gender: z.enum(GENDERS, { message: "Choose a gender." }),
  phone: z.string().trim().min(1, "Enter a phone number.").regex(PHONE, "Enter a full phone number, e.g. +880 1711 402 315."),
  email: z.union([z.literal(""), z.string().trim().pipe(z.email("Enter a valid email address."))]),
  condition: z.enum(CONDITIONS, { message: "Choose a condition." }),
  admissionDate: z.string().min(1, "Enter the admission date.").pipe(date).refine((v) => v <= today(), "Admission date can't be in the future."),
  diagnosis: z.string().trim().min(1, "Enter a diagnosis.").min(2, "Enter a fuller diagnosis.").max(200),
  doctor: z.string(),
  notes: z.string().max(1000, "Keep notes under 1,000 characters."),
});
export type PatientFormValues = z.infer<typeof patientFormSchema>;

/** Create needs a doctor; edit may choose Unassigned (""). */
export const patientCreateSchema = patientFormSchema.refine((v) => v.doctor !== "", { message: "Choose a doctor.", path: ["doctor"] });

export const patientListParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  limit: z.coerce.number().int().refine((n) => [10, 20, 30, 40, 50].includes(n)).catch(10).default(10),
  searchTerm: z.string().trim().max(100).optional().catch(undefined),
  condition: z.enum(CONDITIONS).optional().catch(undefined),
  gender: z.enum(GENDERS).optional().catch(undefined),
  doctor: z.union([z.string().regex(/^[a-f0-9]{24}$/), z.literal("unassigned")]).optional().catch(undefined),
  from: date.optional().catch(undefined),
  to: date.optional().catch(undefined),
  sort: z.enum(["-admissionDate", "admissionDate", "name", "-name"]).catch("-admissionDate").default("-admissionDate"),
});
export type PatientListParams = z.infer<typeof patientListParamsSchema>;
export const PATIENT_LIST_DEFAULTS = { page: 1, limit: 10, sort: "-admissionDate" } as const;
