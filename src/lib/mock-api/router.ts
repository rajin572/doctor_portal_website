import "server-only";
import { z } from "zod";
import { SPECIALIZATIONS, type TSpecialization } from "@/constants/specializations";
import { CONDITIONS, GENDERS, type TCondition } from "@/constants/patient";
import type { IApiResponse, IMeta } from "@/types";
import { buildSeed, newId, type MockDoctor, type MockPatient } from "./seed";

/* In-memory implementation of project-docs/04-architecture/api-spec.yaml. It follows the same
   rules as the planned Express API (whitelisted filters, word-prefix search, 404 on foreign
   patients, 409 on duplicate email and on deleting a doctor who still has patients) so the UI is
   built against real behaviour. Delete this folder when the backend is live. */

interface MockRequest {
  method: string;
  path: string;
  query: Record<string, string | number | boolean | null | undefined>;
  body: unknown;
  token: string | null;
}

interface Store {
  doctors: MockDoctor[];
  patients: MockPatient[];
  loginAttempts: Map<string, number[]>;
}

const g = globalThis as unknown as { __dtMockStore?: Store };
const db = (): Store => {
  if (!g.__dtMockStore) g.__dtMockStore = { ...buildSeed(), loginAttempts: new Map() };
  return g.__dtMockStore;
};

const ADMIN = { _id: "ad0000000000000000000001", fullName: "Admin User", email: "admin@doctortracker.dev", password: "Admin@12345", role: "admin" };

/* ───────── response helpers ───────── */
const ok = <T>(data: T, message = "OK", meta?: IMeta, statusCode = 200): IApiResponse<T> => ({ success: true, statusCode, status: statusCode, message, meta, data });
const fail = <T>(status: number, message: string, errorSources = [{ path: "", message }], data: unknown = null): IApiResponse<T> => ({ success: false, statusCode: status, status, message, errorSources, data: data as T });
const zodFail = <T>(error: z.ZodError): IApiResponse<T> =>
  fail<T>(400, "Validation error", error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));

/* ───────── token (unsigned, mock only) ───────── */
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const makeToken = () => {
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: "none", typ: "JWT" })}.${b64({ userId: ADMIN._id, role: ADMIN.role, fullName: ADMIN.fullName, email: ADMIN.email, iat: now, exp: now + 86400 })}.mock`;
};
const verify = (token: string | null) => {
  if (!token) return false;
  const raw = token.replace(/^Bearer\s+/i, "");
  const [, payload, sig] = raw.split(".");
  if (!payload || sig !== "mock") return false;
  try {
    const p = JSON.parse(Buffer.from(payload, "base64url").toString());
    return p.role === "admin" && p.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

/* ───────── shared validation ───────── */
const objectId = z.string().regex(/^[a-f0-9]{24}$/, "Invalid id");
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const phone = z.string().trim().regex(/^\+?[0-9\s\-()]{7,20}$/, "Enter a full phone number, e.g. +880 1711 402 315.");
const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  searchTerm: z.string().trim().max(100).optional(),
  from: dateStr.optional(),
  to: dateStr.optional(),
  tz: z.string().optional(),
};
const checkRange = (q: { from?: string; to?: string }) => !q.from || !q.to || q.from <= q.to;

const doctorQuery = z
  .object({ ...pageQuery, specialization: z.enum(SPECIALIZATIONS).optional(), hospital: z.string().max(120).optional(), sort: z.enum(["-createdAt", "createdAt", "name", "-name"]).default("-createdAt") })
  .strict()
  .refine(checkRange, { message: "`to` must be on or after `from`", path: ["to"] });
const patientQuery = z
  .object({
    ...pageQuery,
    condition: z.enum(CONDITIONS).optional(),
    gender: z.enum(GENDERS).optional(),
    doctor: z.union([objectId, z.literal("unassigned")]).optional(),
    sort: z.enum(["-admissionDate", "admissionDate", "name", "-name"]).default("-admissionDate"),
  })
  .strict()
  .refine(checkRange, { message: "`to` must be on or after `from`", path: ["to"] });

const doctorBody = z
  .object({
    name: z.string().trim().min(2, "Enter the doctor's name.").max(100),
    specialization: z.enum(SPECIALIZATIONS, { message: "Choose a specialization." }),
    hospital: z.string().trim().min(2, "Enter the hospital.").max(120),
    phone,
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  })
  .strict();
const notFuture = (s: string) => s <= new Date().toISOString().slice(0, 10);
const patientBase = {
  name: z.string().trim().min(2, "Enter the patient's name.").max(100),
  dateOfBirth: dateStr.refine(notFuture, "Date of birth can't be in the future."),
  gender: z.enum(GENDERS),
  phone,
  email: z.union([z.string().trim().toLowerCase().email("Enter a valid email address."), z.literal(""), z.null()]).optional(),
  condition: z.enum(CONDITIONS),
  diagnosis: z.string().trim().min(2, "Enter a diagnosis.").max(200),
  admissionDate: dateStr.refine(notFuture, "Admission date can't be in the future.").optional(),
  notes: z.string().max(1000).optional().nullable(),
};
const patientUnderDoctorBody = z.object(patientBase).strict();
const patientBody = z.object({ ...patientBase, doctor: objectId }).strict();
const patientPatch = z
  .object({ ...patientBase, doctor: z.union([objectId, z.null()]) })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, "Send at least one field");

/* ───────── search + date helpers ───────── */
const tokens = (...values: (string | undefined | null)[]) => {
  const out = new Set<string>();
  for (const v of values) {
    if (!v) continue;
    const s = v.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
    s.split(/[^a-z0-9]+/).filter(Boolean).forEach((t) => out.add(t));
    if (v.includes("@")) out.add(v.toLowerCase());
    const digits = v.replace(/\D/g, "");
    if (digits.length >= 7) out.add(digits);
  }
  return [...out];
};
const matches = (term: string | undefined, values: (string | undefined | null)[]) => {
  if (!term) return true;
  const words = term.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 5);
  const t = tokens(...values);
  return words.every((w) => t.some((tok) => tok.startsWith(w.replace(/[^a-z0-9@.+]/g, "")) || (w.replace(/\D/g, "").length >= 3 && tok.startsWith(w.replace(/\D/g, "")))));
};
// Building an Intl.DateTimeFormat is costly; dayKey runs once per record, so keep one per time zone.
const dayFormatters = new Map<string, Intl.DateTimeFormat>();
const dayKey = (isoDate: string, tz = "UTC") => {
  try {
    let f = dayFormatters.get(tz);
    if (!f) {
      f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
      dayFormatters.set(tz, f);
    }
    return f.format(new Date(isoDate));
  } catch {
    return isoDate.slice(0, 10);
  }
};
const inRange = (isoDate: string, from?: string, to?: string, tz?: string) => {
  const k = dayKey(isoDate, tz);
  return (!from || k >= from) && (!to || k <= to);
};
const paginate = <T>(rows: T[], page: number, limit: number) => {
  const total = rows.length;
  return { data: rows.slice((page - 1) * limit, page * limit), meta: { page, limit, total, totalPage: Math.max(1, Math.ceil(total / limit)) } };
};
const cmp = (a: string, b: string) => a.localeCompare(b);
const sorter = <T extends { _id: string }>(sort: string, key: (r: T) => string) => (a: T, b: T) => {
  const desc = sort.startsWith("-");
  const r = cmp(key(a), key(b)) || cmp(a._id, b._id);
  return desc ? -r : r;
};

/* ───────── shapes ───────── */
const counts = (doctorId: string) => {
  const mine = db().patients.filter((p) => p.doctor === doctorId);
  const byCondition = Object.fromEntries(CONDITIONS.map((c) => [c, mine.filter((p) => p.condition === c).length])) as Record<TCondition, number>;
  return { patientCount: mine.length, criticalCount: byCondition.critical, conditionCounts: byCondition };
};
const listItem = (d: MockDoctor) => {
  const c = counts(d._id);
  return { ...d, patientCount: c.patientCount, criticalCount: c.criticalCount };
};
const patientOut = (p: MockPatient) => {
  const d = p.doctor ? db().doctors.find((x) => x._id === p.doctor) : null;
  return { ...p, doctor: d ? { _id: d._id, name: d.name, specialization: d.specialization } : null };
};
const findDoctor = (id: string) => db().doctors.find((d) => d._id === id);
const emailTaken = (email: string, exceptId?: string) => db().doctors.some((d) => d.email === email && d._id !== exceptId);
const dupEmail = <T>() => fail<T>(409, "A doctor with this email already exists.", [{ path: "email", message: "A doctor with this email already exists." }]);

const listPatients = (rows: MockPatient[], q: z.infer<typeof patientQuery>) => {
  const filtered = rows
    .filter((p) => (!q.condition || p.condition === q.condition) && (!q.gender || p.gender === q.gender))
    .filter((p) => (q.doctor === "unassigned" ? p.doctor === null : !q.doctor || p.doctor === q.doctor))
    .filter((p) => inRange(p.admissionDate, q.from, q.to, q.tz))
    .filter((p) => matches(q.searchTerm, [p.name, p.email, p.phone, p.diagnosis]))
    .sort(sorter<MockPatient>(q.sort, (p) => (q.sort.includes("name") ? p.name : p.admissionDate)));
  const { data, meta } = paginate(filtered, q.page, q.limit);
  return ok(data.map(patientOut), "Patients retrieved", meta);
};

const createPatient = (body: z.infer<typeof patientUnderDoctorBody>, doctorId: string) => {
  const now = new Date().toISOString();
  const p: MockPatient = {
    _id: newId(),
    name: body.name,
    dateOfBirth: `${body.dateOfBirth}T00:00:00.000Z`,
    gender: body.gender,
    phone: body.phone,
    email: body.email || undefined,
    condition: body.condition,
    diagnosis: body.diagnosis,
    admissionDate: `${body.admissionDate ?? now.slice(0, 10)}T00:00:00.000Z`,
    notes: body.notes || undefined,
    doctor: doctorId,
    createdAt: now,
    updatedAt: now,
  };
  db().patients.push(p);
  return p;
};

/* ───────── dashboard ───────── */
const shiftDays = (key: string, days: number) => {
  const d = new Date(`${key}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const daysBetween = (a: string, b: string) => Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 864e5);
const bucketOf = (key: string, granularity: string) => {
  if (granularity === "month") return `${key.slice(0, 7)}-01`;
  if (granularity === "week") {
    const d = new Date(`${key}T00:00:00Z`);
    const dow = (d.getUTCDay() + 6) % 7;
    return shiftDays(key, -dow);
  }
  return key;
};
const pct = (cur: number, prev: number) => (prev === 0 ? null : Math.round(((cur - prev) / prev) * 1000) / 10);

const dashboard = (path: string, query: MockRequest["query"]) => {
  const s = db();
  const tz = typeof query.tz === "string" ? query.tz : "UTC";
  const today = dayKey(new Date().toISOString(), tz);
  const to = typeof query.to === "string" ? query.to : today;
  const from = typeof query.from === "string" ? query.from : shiftDays(to, -29);
  const span = daysBetween(from, to) + 1;
  const prevTo = shiftDays(from, -1);
  const prevFrom = shiftDays(prevTo, -(span - 1));
  const count = <T extends { createdAt: string }>(rows: T[], key: (r: T) => string, a: string, b: string) => rows.filter((r) => inRange(key(r), a, b, tz)).length;

  if (path === "/dashboard/summary") {
    const earliest = s.patients.reduce((m, p) => (p.admissionDate < m ? p.admissionDate : m), new Date().toISOString());
    const hasPrev = dayKey(earliest, tz) <= prevFrom;
    const curP = count(s.patients, (p) => p.admissionDate, from, to);
    const prevP = count(s.patients, (p) => p.admissionDate, prevFrom, prevTo);
    const curD = count(s.doctors, (d) => d.createdAt, from, to);
    const prevD = count(s.doctors, (d) => d.createdAt, prevFrom, prevTo);
    const assigned = s.patients.filter((p) => p.doctor).length;
    return ok({
      totalDoctors: s.doctors.length,
      totalPatients: s.patients.length,
      totalHospitals: new Set(s.doctors.map((d) => d.hospital)).size,
      criticalPatients: s.patients.filter((p) => p.condition === "critical").length,
      unassignedPatients: s.patients.filter((p) => !p.doctor).length,
      avgPatientsPerDoctor: s.doctors.length ? Math.round((assigned / s.doctors.length) * 10) / 10 : 0,
      newPatients: { current: curP, previous: prevP, changePct: hasPrev ? pct(curP, prevP) : null },
      newDoctors: { current: curD, previous: prevD, changePct: hasPrev ? pct(curD, prevD) : null },
    }, "Summary retrieved");
  }

  if (path === "/dashboard/trends") {
    const granularity = ["day", "week", "month"].includes(String(query.granularity)) ? String(query.granularity) : "day";
    const buckets: string[] = [];
    for (let k = from; k <= to; k = shiftDays(k, 1)) {
      const b = bucketOf(k, granularity);
      if (buckets[buckets.length - 1] !== b) buckets.push(b);
    }
    const tally = (rows: { at: string }[], a: string, b: string) => {
      const m = new Map<string, number>();
      rows.forEach((r) => {
        const k = dayKey(r.at, tz);
        if (k >= a && k <= b) m.set(bucketOf(k, granularity), (m.get(bucketOf(k, granularity)) ?? 0) + 1);
      });
      return m;
    };
    const pts = tally(s.patients.map((p) => ({ at: p.admissionDate })), from, to);
    const docs = tally(s.doctors.map((d) => ({ at: d.createdAt })), from, to);
    const hasPrev = granularity !== "month";
    const prev = hasPrev ? tally(s.patients.map((p) => ({ at: p.admissionDate })), prevFrom, prevTo) : new Map<string, number>();
    const prevBuckets: string[] = [];
    if (hasPrev) for (let k = prevFrom; k <= prevTo; k = shiftDays(k, 1)) { const b = bucketOf(k, granularity); if (prevBuckets[prevBuckets.length - 1] !== b) prevBuckets.push(b); }
    return ok(buckets.map((b, i) => ({ period: b, patients: pts.get(b) ?? 0, doctors: docs.get(b) ?? 0, previousPatients: hasPrev ? prev.get(prevBuckets[i]) ?? 0 : null })), "Trends retrieved");
  }

  if (path === "/dashboard/patients-per-doctor") {
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const m = new Map<string, number>();
    s.patients.forEach((p) => p.doctor && m.set(p.doctor, (m.get(p.doctor) ?? 0) + 1));
    const rows = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id, n]) => {
      const d = findDoctor(id)!;
      return { doctorId: id, name: d.name, specialization: d.specialization, count: n };
    });
    return ok(rows, "Patients per doctor retrieved");
  }

  if (path === "/dashboard/breakdowns") {
    const bySpec = new Map<TSpecialization, number>();
    s.doctors.forEach((d) => bySpec.set(d.specialization, (bySpec.get(d.specialization) ?? 0) + 1));
    return ok({
      byCondition: CONDITIONS.map((c) => ({ condition: c, count: s.patients.filter((p) => p.condition === c).length })),
      bySpecialization: [...bySpec.entries()].map(([specialization, count]) => ({ specialization, count })).sort((a, b) => b.count - a.count || a.specialization.localeCompare(b.specialization)),
    }, "Breakdowns retrieved");
  }
  return null;
};

/* ───────── router ───────── */
export const handleMockRequest = async <T>(req: MockRequest): Promise<IApiResponse<T>> => {
  const res = route(req);
  return res as IApiResponse<T>;
};

const route = (req: MockRequest): IApiResponse<unknown> => {
  const { method, path, body } = req;
  const query = Object.fromEntries(Object.entries(req.query).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)]));
  const s = db();

  if (method === "POST" && path === "/auth/login") {
    const parsed = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address."), password: z.string().min(6, "Enter your password.") }).safeParse(body);
    if (!parsed.success) return zodFail(parsed.error);
    const now = Date.now();
    const attempts = (s.loginAttempts.get(parsed.data.email) ?? []).filter((t) => now - t < 15 * 60e3);
    if (attempts.length >= 10) return fail(429, "Too many sign-in attempts. Try again in 15 minutes.");
    if (parsed.data.email !== ADMIN.email || parsed.data.password !== ADMIN.password) {
      s.loginAttempts.set(parsed.data.email, [...attempts, now]);
      return fail(401, "Invalid email or password.");
    }
    s.loginAttempts.delete(parsed.data.email);
    return ok({ accessToken: makeToken(), user: { _id: ADMIN._id, fullName: ADMIN.fullName, email: ADMIN.email, role: ADMIN.role } }, "Logged in");
  }

  if (!verify(req.token)) return fail(401, "you are not authorized!");

  if (path.startsWith("/dashboard/") && method === "GET") return dashboard(path, query) ?? fail(404, "Not found");

  // /doctors
  if (path === "/doctors" && method === "GET") {
    const q = doctorQuery.safeParse(query);
    if (!q.success) return zodFail(q.error);
    const v = q.data;
    const rows = s.doctors
      .filter((d) => (!v.specialization || d.specialization === v.specialization) && (!v.hospital || d.hospital === v.hospital))
      .filter((d) => inRange(d.createdAt, v.from, v.to, v.tz))
      .filter((d) => matches(v.searchTerm, [d.name, d.email, d.phone, d.hospital, d.specialization]))
      .sort(sorter<MockDoctor>(v.sort, (d) => (v.sort.includes("name") ? d.name : d.createdAt)));
    const { data, meta } = paginate(rows, v.page, v.limit);
    return ok(data.map(listItem), "Doctors retrieved", meta);
  }
  if (path === "/doctors" && method === "POST") {
    const b = doctorBody.safeParse(body);
    if (!b.success) return zodFail(b.error);
    if (emailTaken(b.data.email)) return dupEmail();
    const now = new Date().toISOString();
    const d: MockDoctor = { _id: newId(), ...b.data, createdAt: now, updatedAt: now };
    s.doctors.push(d);
    return ok(d, `Dr. ${d.name} added`, undefined, 201);
  }
  if (path === "/doctors/filter-options" && method === "GET") {
    return ok({ specializations: [...SPECIALIZATIONS], hospitals: [...new Set(s.doctors.map((d) => d.hospital))].sort() }, "Filter options retrieved");
  }

  const docMatch = path.match(/^\/doctors\/([^/]+)(?:\/(patients|delete-preview)(?:\/([^/]+))?)?$/);
  if (docMatch) {
    const [, id, sub, patientId] = docMatch;
    if (!objectId.safeParse(id).success) return fail(400, "Invalid doctor id", [{ path: "id", message: "Invalid id" }]);
    const doctor = findDoctor(id);
    if (!doctor) return fail(404, "Doctor not found");

    if (!sub && method === "GET") {
      const c = counts(id);
      return ok({ ...doctor, ...c }, "Doctor retrieved");
    }
    if (!sub && method === "PATCH") {
      const b = doctorBody.partial().strict().refine((x) => Object.keys(x).length > 0, "Send at least one field").safeParse(body);
      if (!b.success) return zodFail(b.error);
      if (b.data.email && emailTaken(b.data.email, id)) return dupEmail();
      Object.assign(doctor, b.data, { updatedAt: new Date().toISOString() });
      return ok(doctor, `Dr. ${doctor.name} updated`);
    }
    if (!sub && method === "DELETE") {
      const mine = s.patients.filter((p) => p.doctor === id);
      if (mine.length && query.unassignPatients !== "true") return fail(409, `Doctor has ${mine.length} patients`, undefined, { patientCount: mine.length });
      mine.forEach((p) => { p.doctor = null; p.updatedAt = new Date().toISOString(); });
      s.doctors = s.doctors.filter((d) => d._id !== id);
      return ok({ deletedDoctorId: id, unassignedCount: mine.length }, `Dr. ${doctor.name} deleted`);
    }
    if (sub === "delete-preview" && method === "GET") {
      const mine = s.patients.filter((p) => p.doctor === id);
      const critical = mine.filter((p) => p.condition === "critical");
      const others = mine.filter((p) => p.condition !== "critical").sort((a, b) => b.admissionDate.localeCompare(a.admissionDate));
      const preview = [...critical.sort((a, b) => b.admissionDate.localeCompare(a.admissionDate)), ...others].slice(0, 10).map((p) => ({ _id: p._id, name: p.name, dateOfBirth: p.dateOfBirth, gender: p.gender, condition: p.condition }));
      return ok({ doctor, patientCount: mine.length, criticalCount: critical.length, patients: preview }, "Delete preview retrieved");
    }
    if (sub === "patients" && !patientId && method === "GET") {
      const q = patientQuery.safeParse(query);
      if (!q.success) return zodFail(q.error);
      return listPatients(s.patients.filter((p) => p.doctor === id), { ...q.data, doctor: undefined });
    }
    if (sub === "patients" && !patientId && method === "POST") {
      const b = patientUnderDoctorBody.safeParse(body);
      if (!b.success) return zodFail(b.error);
      return ok(patientOut(createPatient(b.data, id)), `${b.data.name} added`, undefined, 201);
    }
    if (sub === "patients" && patientId && method === "DELETE") {
      const p = s.patients.find((x) => x._id === patientId && x.doctor === id);
      if (!p) return fail(404, "Patient not found under this doctor");
      p.doctor = null;
      p.updatedAt = new Date().toISOString();
      return ok(patientOut(p), `${p.name} is now unassigned`);
    }
    return fail(405, "Method not allowed");
  }

  // /patients
  if (path === "/patients" && method === "GET") {
    const q = patientQuery.safeParse(query);
    if (!q.success) return zodFail(q.error);
    return listPatients(s.patients, q.data);
  }
  if (path === "/patients" && method === "POST") {
    const b = patientBody.safeParse(body);
    if (!b.success) return zodFail(b.error);
    if (!findDoctor(b.data.doctor)) return fail(404, "Doctor not found", [{ path: "doctor", message: "Doctor not found" }]);
    const { doctor, ...rest } = b.data;
    return ok(patientOut(createPatient(rest, doctor)), `${b.data.name} added`, undefined, 201);
  }
  const patMatch = path.match(/^\/patients\/([^/]+)$/);
  if (patMatch) {
    const id = patMatch[1];
    if (!objectId.safeParse(id).success) return fail(400, "Invalid patient id");
    const p = s.patients.find((x) => x._id === id);
    if (!p) return fail(404, "Patient not found");
    if (method === "GET") return ok(patientOut(p), "Patient retrieved");
    if (method === "PATCH") {
      const b = patientPatch.safeParse(body);
      if (!b.success) return zodFail(b.error);
      if (b.data.doctor && !findDoctor(b.data.doctor)) return fail(404, "Doctor not found", [{ path: "doctor", message: "Doctor not found" }]);
      const { dateOfBirth, admissionDate, email, notes, ...rest } = b.data;
      Object.assign(p, rest, {
        ...(dateOfBirth ? { dateOfBirth: `${dateOfBirth}T00:00:00.000Z` } : {}),
        ...(admissionDate ? { admissionDate: `${admissionDate}T00:00:00.000Z` } : {}),
        ...(email !== undefined ? { email: email || undefined } : {}),
        ...(notes !== undefined ? { notes: notes || undefined } : {}),
        updatedAt: new Date().toISOString(),
      });
      return ok(patientOut(p), `${p.name} updated`);
    }
    if (method === "DELETE") {
      s.patients = s.patients.filter((x) => x._id !== id);
      return ok({ _id: id }, `${p.name} deleted`);
    }
  }
  return fail(404, "Not found");
};
