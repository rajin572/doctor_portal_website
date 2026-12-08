import "server-only";
import type { TCondition, TGender } from "@/constants/patient";
import type { TSpecialization } from "@/constants/specializations";

/* Deterministic demo data for the mock API. The doctors and patients named in the design
   (design/assets/data.js) are kept exactly; the rest is generated with a seeded PRNG so every
   page and the dashboard agree with each other. Removed together with src/lib/mock-api once the
   Express API is live (MOCK_API=false). */

export interface MockDoctor {
  _id: string;
  name: string;
  specialization: TSpecialization;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockPatient {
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
  doctor: string | null;
  createdAt: string;
  updatedAt: string;
}

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DAY = 864e5;
const iso = (d: Date) => d.toISOString();
const dateOnly = (s: string) => new Date(`${s}T00:00:00.000Z`);
const utcToday = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

let idCounter = 0;
export const newId = () => {
  idCounter += 1;
  const time = Math.floor(Date.now() / 1000).toString(16).padStart(8, "0");
  return (time + idCounter.toString(16).padStart(16, "0")).slice(0, 24);
};
const fixedId = (prefix: string, n: number) => `${prefix}${n.toString(16).padStart(24 - prefix.length, "0")}`;

const DOMAIN: Record<string, string> = {
  "Banani Lakeview Clinic": "lakeview.com.bd",
  "Chattogram Metro Hospital": "ctgmetro.org",
  "Dhanmondi General Hospital": "dhanmondigeneral.bd",
  "Gulshan Heart Institute": "gulshanheart.bd",
  "Mirpur Central Hospital": "mirpurcentral.bd",
  "Rajshahi Riverside Hospital": "riverside-rj.org",
  "Sylhet Valley Medical": "valleymedical.bd",
  "Uttara Crescent Hospital": "crescent-uttara.bd",
};
const HOSPITALS = Object.keys(DOMAIN);

// name, specialization, hospital, phone, joined, patients, critical, recovering, observation
type DoctorSpec = [string, TSpecialization, string, string, string, number, number, number, number];
const DESIGN_DOCTORS: DoctorSpec[] = [
  ["Kamal Uddin", "Cardiology", "Gulshan Heart Institute", "+880 1711 402 315", "2026-01-14", 61, 9, 14, 8],
  ["Nasima Akter", "General Medicine", "Mirpur Central Hospital", "+880 1819 220 487", "2026-02-02", 54, 6, 12, 10],
  ["Mahmudul Hasan", "General Medicine", "Dhanmondi General Hospital", "+880 1552 318 904", "2026-08-12", 48, 5, 11, 9],
  ["Rehana Parvin", "Pulmonology", "Chattogram Metro Hospital", "+880 1913 660 112", "2026-03-21", 44, 8, 10, 9],
  ["Arif Chowdhury", "Orthopedics", "Uttara Crescent Hospital", "+880 1677 045 239", "2026-04-09", 41, 1, 17, 4],
  ["Sarah Mitchell", "Oncology", "Dhanmondi General Hospital", "+880 1730 881 506", "2026-04-28", 39, 11, 8, 9],
  ["Shafiqul Alam", "Nephrology", "Rajshahi Riverside Hospital", "+880 1789 503 671", "2026-05-17", 36, 4, 9, 7],
  ["Priya Raman", "Endocrinology", "Sylhet Valley Medical", "+880 1521 774 093", "2026-08-27", 33, 2, 7, 6],
  ["Imran Hossain", "Orthopedics", "Chattogram Metro Hospital", "+880 1612 937 448", "2026-09-11", 29, 0, 12, 3],
  ["Farhana Chowdhury", "Gynecology", "Dhanmondi General Hospital", "+880 1844 152 760", "2026-09-30", 27, 1, 6, 4],
  ["Ayesha Khan", "Cardiology", "Gulshan Heart Institute", "+880 1711 958 204", "2026-07-03", 24, 3, 5, 2],
  ["Tanvir Rahman", "Neurology", "Mirpur Central Hospital", "+880 1956 413 827", "2026-10-18", 22, 2, 5, 4],
  ["Daniel Okafor", "Oncology", "Dhanmondi General Hospital", "+880 1703 286 519", "2026-11-02", 17, 4, 3, 3],
  ["Sabrina Islam", "Pediatrics", "Uttara Crescent Hospital", "+880 1880 649 035", "2026-11-21", 9, 1, 2, 1],
  ["Mei Lin Tan", "Dermatology", "Banani Lakeview Clinic", "+880 1567 302 918", "2026-11-29", 5, 0, 1, 0],
  ["Rafiq Ahmed", "Nephrology", "Rajshahi Riverside Hospital", "+880 1622 071 384", "2026-12-06", 0, 0, 0, 0],
];

// Remaining doctors, so the specialization mix matches the design (Cardiology 6 … Urology 0).
const MORE_DOCTORS: [string, TSpecialization, number][] = [
  ["Hasina Khatun", "Pediatrics", 21], ["Mostafa Khalid", "Psychiatry", 14], ["Abdullah Al Mamun", "Pulmonology", 18],
  ["Ayan Sen", "General Medicine", 19], ["Rumana Ayub", "Gastroenterology", 16], ["Fahim Morshed", "Cardiology", 25],
  ["Nusrat Jahan", "Cardiology", 22], ["Zahid Hasan", "Cardiology", 20], ["Elena Petrova", "Cardiology", 12],
  ["Kazi Rakib", "General Medicine", 24], ["Sharmin Sultana", "General Medicine", 17], ["Ravi Shankar", "Orthopedics", 15],
  ["Tasnim Ferdous", "Orthopedics", 11], ["Laila Arjumand", "Pediatrics", 13], ["Sohel Rana", "Pediatrics", 9],
  ["Nadia Rahman", "Gynecology", 18], ["Moushumi Das", "Gynecology", 10], ["Asif Iqbal", "Neurology", 16],
  ["Grace Mendes", "Neurology", 8], ["Habib Wahid", "Oncology", 14], ["Anika Tabassum", "Dermatology", 7],
  ["Kenji Watanabe", "Endocrinology", 12], ["Monirul Islam", "Gastroenterology", 11], ["Shamim Reza", "ENT", 9],
  ["Fatima Zohra", "Ophthalmology", 8], ["Jubayer Alam", "Radiology", 6],
];

type NamedPatient = [string, TGender, number, TCondition, string, number | null, string, string, string?];
// name, gender, age, condition, diagnosis, design doctor index (0-based) or null, admitted, phone, email
const NAMED_PATIENTS: NamedPatient[] = [
  ["John Smith", "male", 54, "critical", "Acute myocardial infarction", 10, "2026-12-07", "+880 1711 330 914", "john.smith@mailbox.org"],
  ["Mehedi Hasan", "male", 67, "critical", "Unstable angina", 10, "2026-12-05", "+880 1819 552 107"],
  ["Tania Parvin", "female", 45, "critical", "Heart failure, reduced ejection fraction", 10, "2026-12-01", "+880 1552 019 388", "tania.parvin@gmail.com"],
  ["Rina Akter", "female", 31, "stable", "Mitral valve prolapse", 10, "2026-11-28", "+880 1913 274 650", "rina.akter@yahoo.com"],
  ["Abdul Karim", "male", 72, "recovering", "Post-CABG follow-up", 10, "2026-11-24", "+880 1677 830 221"],
  ["Nadia Sultana", "female", 38, "under_observation", "Atrial fibrillation", 10, "2026-11-19", "+880 1730 446 812", "nadia.s@outlook.com"],
  ["Omar Faruk", "male", 59, "recovering", "Hypertensive heart disease", 10, "2026-11-12", "+880 1789 115 036"],
  ["Lucy Fernandes", "female", 63, "stable", "Stable angina", 10, "2026-11-06", "+880 1521 908 447", "lucy.fernandes@gmail.com"],
  ["Jahid Hasan", "male", 47, "stable", "Supraventricular tachycardia", 10, "2026-10-29", "+880 1612 650 983"],
  ["Shirin Akhter", "female", 52, "recovering", "Acute pericarditis", 10, "2026-10-21", "+880 1844 271 509", "shirin.akhter@gmail.com"],
  ["Rahim Uddin", "male", 41, "under_observation", "Dengue fever with warning signs", 1, "2026-12-08", "+880 1956 702 318"],
  ["Fatema Begum", "female", 29, "stable", "Gestational diabetes", 9, "2026-12-07", "+880 1703 884 120", "fatema.begum@gmail.com"],
  ["Arjun Mehta", "male", 35, "recovering", "ACL reconstruction, left knee", 4, "2026-12-06", "+880 1880 316 742", "arjun.mehta@proton.me"],
  ["Sumaiya Rahman", "female", 8, "stable", "Acute bronchiolitis", null, "2026-12-06", "+880 1567 449 210"],
  ["Nurul Islam", "male", 66, "critical", "Chronic kidney disease, stage 4", 6, "2026-12-04", "+880 1622 908 553"],
  ["Emily Carter", "female", 44, "recovering", "Thyroidectomy follow-up", 7, "2026-12-03", "+880 1711 627 049", "emily.carter@gmail.com"],
  ["Habibur Rahman", "male", 71, "under_observation", "COPD exacerbation", null, "2026-12-02", "+880 1819 034 876"],
  ["Lamia Haque", "female", 26, "stable", "Migraine without aura", 11, "2026-12-02", "+880 1552 781 630", "lamia.haque@gmail.com"],
  ["Kabir Hossain", "male", 58, "stable", "Type 2 diabetes mellitus", null, "2026-11-29", "+880 1913 520 384"],
  ["Monira Khatun", "female", 34, "recovering", "Laparoscopic appendectomy", null, "2026-11-25", "+880 1677 210 958"],
  ["Selina Gomes", "female", 49, "under_observation", "Community-acquired pneumonia", null, "2026-11-20", "+880 1730 662 471", "selina.gomes@gmail.com"],
  ["Ashraful Islam", "male", 63, "critical", "Ischaemic stroke, left MCA", null, "2026-11-17", "+880 1789 403 125"],
  ["Rubina Yasmin", "female", 37, "stable", "Iron-deficiency anaemia", null, "2026-11-14", "+880 1521 336 870"],
  ["Tariq Aziz", "male", 45, "recovering", "Lumbar disc herniation, L4-L5", null, "2026-11-09", "+880 1612 774 302"],
  ["Joya Das", "female", 22, "stable", "Polycystic ovary syndrome", null, "2026-11-03", "+880 1844 019 665", "joya.das@gmail.com"],
  ["Moinul Haque", "male", 80, "under_observation", "Syncope, cause under evaluation", null, "2026-10-30", "+880 1956 287 441"],
];
const UNASSIGNED_TOTAL = 24;

const FIRST: Record<TGender, string[]> = {
  male: ["Rafi", "Sakib", "Tanvir", "Mizanur", "Anwar", "Jamal", "Shahid", "Rashed", "Nazmul", "Faisal", "Imtiaz", "Rezaul", "Golam", "Masud", "Hasan", "Arman", "David", "Michael", "Sanjay", "Ahmed", "Kawsar", "Mamun", "Sajjad", "Rubel", "Shuvo"],
  female: ["Ayesha", "Farzana", "Sadia", "Nasrin", "Rokeya", "Sharmin", "Tahmina", "Mithila", "Afroza", "Jannat", "Parvin", "Nusrat", "Salma", "Sabina", "Riya", "Anjali", "Maria", "Sophia", "Laboni", "Shapla", "Hena", "Ruma", "Tanjila", "Mim", "Priya"],
  other: ["Alex", "Robin", "Joy", "Kiran"],
};
const LAST = ["Rahman", "Hossain", "Islam", "Ahmed", "Chowdhury", "Akter", "Begum", "Sarkar", "Mia", "Uddin", "Haque", "Karim", "Das", "Roy", "Barua", "Siddiqui", "Talukder", "Mollah", "Sheikh", "Bhuiyan", "Khan", "Paul", "Gomes", "D'Costa", "Biswas"];
const DIAGNOSES: Partial<Record<TSpecialization, string[]>> & { general: string[] } = {
  Cardiology: ["Stable angina", "Atrial fibrillation", "Hypertensive heart disease", "Heart failure, preserved ejection fraction", "Dilated cardiomyopathy", "Post-PCI follow-up", "Bradycardia, symptomatic"],
  "General Medicine": ["Dengue fever", "Typhoid fever", "Uncontrolled hypertension", "Type 2 diabetes mellitus", "Urinary tract infection", "Acute gastroenteritis", "Viral fever, cause under evaluation"],
  Pulmonology: ["COPD exacerbation", "Bronchial asthma", "Community-acquired pneumonia", "Pulmonary tuberculosis", "Interstitial lung disease", "Pleural effusion"],
  Orthopedics: ["Fracture, distal radius", "ACL tear, right knee", "Lumbar disc herniation", "Osteoarthritis, both knees", "Rotator cuff tear", "Hip fracture, post-ORIF"],
  Oncology: ["Breast carcinoma, on chemotherapy", "Non-small cell lung cancer", "Colorectal carcinoma", "Diffuse large B-cell lymphoma", "Ovarian carcinoma", "Hepatocellular carcinoma"],
  Nephrology: ["Chronic kidney disease, stage 3", "Acute kidney injury", "Nephrotic syndrome", "Diabetic nephropathy", "On maintenance haemodialysis"],
  Endocrinology: ["Type 1 diabetes mellitus", "Hypothyroidism", "Graves' disease", "Diabetic ketoacidosis, recovered", "Cushing's syndrome, under evaluation"],
  Gynecology: ["Gestational diabetes", "Pre-eclampsia", "Uterine fibroids", "Polycystic ovary syndrome", "Post-caesarean follow-up"],
  Neurology: ["Migraine with aura", "Ischaemic stroke", "Epilepsy, focal seizures", "Parkinson's disease", "Guillain-Barré syndrome"],
  Pediatrics: ["Acute bronchiolitis", "Pneumonia", "Febrile seizure", "Acute otitis media", "Severe acute malnutrition", "Dengue fever"],
  Dermatology: ["Atopic dermatitis", "Psoriasis vulgaris", "Cellulitis, left leg", "Chronic urticaria"],
  Psychiatry: ["Major depressive disorder", "Generalised anxiety disorder", "Bipolar disorder, manic episode", "Schizophrenia, relapse"],
  Gastroenterology: ["Peptic ulcer disease", "Chronic hepatitis B", "Acute pancreatitis", "Ulcerative colitis", "Liver cirrhosis"],
  ENT: ["Chronic sinusitis", "Tonsillitis, recurrent", "Otitis media with effusion", "Deviated nasal septum"],
  Ophthalmology: ["Senile cataract", "Primary open-angle glaucoma", "Diabetic retinopathy"],
  Radiology: ["Image-guided biopsy follow-up", "Contrast nephropathy watch"],
  general: ["Dengue fever", "Acute gastroenteritis", "Community-acquired pneumonia", "Uncontrolled hypertension", "Type 2 diabetes mellitus", "Urinary tract infection", "Iron-deficiency anaemia", "Viral fever, cause under evaluation"],
};
const NOTES = ["Allergic to penicillin.", "Family prefers updates by phone.", "Needs a wheelchair for transfers.", "Diabetic diet. Check glucose before meals.", "Follow-up scan booked for next week."];

export const buildSeed = () => {
  const rand = mulberry32(20261208);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const today = utcToday();
  const phone = () => {
    const p = ["1711", "1819", "1552", "1913", "1677", "1730", "1789", "1521", "1612", "1844", "1956", "1703", "1880", "1567", "1622"];
    const d = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");
    return `+880 ${pick(p)} ${d(3)} ${d(3)}`;
  };

  const doctors: MockDoctor[] = [];
  const targets: { patients: number; critical: number; recovering: number; observation: number }[] = [];
  DESIGN_DOCTORS.forEach(([name, specialization, hospital, ph, joined, patients, critical, recovering, observation], i) => {
    const created = iso(dateOnly(joined));
    doctors.push({ _id: fixedId("d0c", i + 1), name, specialization, hospital, phone: ph, email: `${name.toLowerCase().replace(/ /g, ".")}@${DOMAIN[hospital]}`, createdAt: created, updatedAt: created });
    targets.push({ patients, critical, recovering, observation });
  });
  const start = Date.UTC(2025, 11, 10);
  const end = Date.UTC(2026, 10, 15);
  MORE_DOCTORS.forEach(([name, specialization, patients], i) => {
    const hospital = HOSPITALS[(i * 3) % HOSPITALS.length];
    const created = iso(new Date(start + Math.floor(rand() * ((end - start) / DAY)) * DAY));
    doctors.push({ _id: fixedId("d0c", DESIGN_DOCTORS.length + i + 1), name, specialization, hospital, phone: phone(), email: `${name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ /g, ".")}@${DOMAIN[hospital]}`, createdAt: created, updatedAt: created });
    const critical = Math.round(patients * 0.1 * (0.6 + rand() * 0.8));
    const recovering = Math.round(patients * 0.25 * (0.7 + rand() * 0.6));
    const observation = Math.round(patients * 0.17 * (0.7 + rand() * 0.6));
    targets.push({ patients, critical, recovering, observation: Math.min(observation, Math.max(0, patients - critical - recovering)) });
  });

  const patients: MockPatient[] = [];
  let pid = 0;
  const pushPatient = (p: Omit<MockPatient, "_id" | "createdAt" | "updatedAt">) => {
    pid += 1;
    patients.push({ ...p, _id: fixedId("9a7", pid), createdAt: p.admissionDate, updatedAt: p.admissionDate });
  };
  const dobFor = (age: number) => iso(new Date(Date.UTC(today.getUTCFullYear() - age, Math.floor(rand() * 12), 1 + Math.floor(rand() * 27))));
  // Admissions get more frequent towards today: pdf ∝ 1 + x over the window.
  const admitted = (from: number) => {
    const span = Math.max(1, Math.floor((today.getTime() - from) / DAY));
    const x = -1 + Math.sqrt(1 + 3 * rand());
    return iso(new Date(from + Math.min(span, Math.floor(x * span)) * DAY));
  };

  const named = NAMED_PATIENTS.map(([name, gender, age, condition, diagnosis, docIndex, adm, ph, email]) => ({ name, gender, age, condition, diagnosis, doctor: docIndex === null ? null : doctors[docIndex]._id, admissionDate: iso(dateOnly(adm)), phone: ph, email }));
  named.forEach((n) => pushPatient({ name: n.name, gender: n.gender, dateOfBirth: dobFor(n.age), phone: n.phone, email: n.email, condition: n.condition, diagnosis: n.diagnosis, admissionDate: n.admissionDate, doctor: n.doctor }));

  const genPatient = (doctor: MockDoctor | null, condition: TCondition) => {
    const gender: TGender = rand() < 0.02 ? "other" : rand() < 0.5 ? "female" : "male";
    const age = doctor?.specialization === "Pediatrics" ? 1 + Math.floor(rand() * 14) : 18 + Math.floor(Math.pow(rand(), 0.9) * 70);
    const first = pick(FIRST[gender]);
    const last = pick(LAST);
    const yearAgo = today.getTime() - 364 * DAY;
    const from = Math.max(yearAgo, doctor ? new Date(doctor.createdAt).getTime() : yearAgo);
    pushPatient({
      name: `${first} ${last}`,
      gender,
      dateOfBirth: dobFor(age),
      phone: phone(),
      email: rand() < 0.45 ? `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "") + "@gmail.com" : undefined,
      condition,
      diagnosis: pick(doctor ? DIAGNOSES[doctor.specialization] ?? DIAGNOSES.general : DIAGNOSES.general),
      admissionDate: admitted(from),
      notes: rand() < 0.2 ? pick(NOTES) : undefined,
      doctor: doctor?._id ?? null,
    });
  };

  doctors.forEach((doctor, i) => {
    const t = targets[i];
    const mine = named.filter((n) => n.doctor === doctor._id);
    const left = {
      critical: Math.max(0, t.critical - mine.filter((n) => n.condition === "critical").length),
      recovering: Math.max(0, t.recovering - mine.filter((n) => n.condition === "recovering").length),
      under_observation: Math.max(0, t.observation - mine.filter((n) => n.condition === "under_observation").length),
    };
    let remaining = Math.max(0, t.patients - mine.length);
    (["critical", "recovering", "under_observation"] as const).forEach((c) => {
      const n = Math.min(left[c], remaining);
      for (let k = 0; k < n; k++) genPatient(doctor, c);
      remaining -= n;
    });
    for (let k = 0; k < remaining; k++) genPatient(doctor, "stable");
  });

  const unassignedNamed = named.filter((n) => n.doctor === null).length;
  const mix: TCondition[] = ["stable", "stable", "stable", "recovering", "recovering", "under_observation", "critical"];
  for (let k = 0; k < UNASSIGNED_TOTAL - unassignedNamed; k++) genPatient(null, mix[k % mix.length]);

  return { doctors, patients };
};
