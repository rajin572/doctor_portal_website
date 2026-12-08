import { z } from "zod";
import { SPECIALIZATIONS } from "@/constants/specializations";

const PHONE = /^\+?[0-9\s\-()]{7,20}$/;
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Shared by DoctorForm (client) and the doctor server actions (re-validated on the server). */
export const doctorFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the doctor's name.").min(2, "Enter the doctor's full name.").max(100, "Keep the name under 100 characters."),
  specialization: z.enum(SPECIALIZATIONS, { message: "Choose a specialization." }),
  hospital: z.string().trim().min(1, "Enter the hospital.").min(2, "Enter the hospital's full name.").max(120),
  phone: z.string().trim().min(1, "Enter a phone number.").regex(PHONE, "Enter a full phone number, e.g. +880 1711 402 315."),
  email: z.string().trim().min(1, "Enter an email address.").pipe(z.email("Enter a valid email address.")),
});
export type DoctorFormValues = z.infer<typeof doctorFormSchema>;

/** URL state of /doctors. Every field falls back to its default when the URL holds a bad value. */
export const doctorListParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  limit: z.coerce.number().int().refine((n) => [10, 20, 30, 40, 50].includes(n)).catch(10).default(10),
  searchTerm: z.string().trim().max(100).optional().catch(undefined),
  specialization: z.enum(SPECIALIZATIONS).optional().catch(undefined),
  hospital: z.string().max(120).optional().catch(undefined),
  from: date.optional().catch(undefined),
  to: date.optional().catch(undefined),
  sort: z.enum(["-createdAt", "createdAt", "name", "-name"]).catch("-createdAt").default("-createdAt"),
});
export type DoctorListParams = z.infer<typeof doctorListParamsSchema>;
export const DOCTOR_LIST_DEFAULTS = { page: 1, limit: 10, sort: "-createdAt" } as const;
