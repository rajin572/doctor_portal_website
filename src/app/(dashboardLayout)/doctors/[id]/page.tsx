import type { Metadata } from "next";
import Topbar from "@/components/shared/Topbar";
import { DoctorActionsMenu, DoctorProfileCard } from "@/features/doctors/components/DoctorProfileCard";
import DoctorPatientsView from "@/features/doctors/components/DoctorPatientsView";
import { deleteParam, getDoctor, getDoctorDeletePreview, getDoctorFilterOptions, getDoctorPatients } from "@/features/doctors/services/doctor.service";
import { patientListParamsSchema } from "@/features/patients/schema";
import { parseListParams } from "@/lib/listParams";
import { fetchWithAuth } from "@/lib/fetchWraper";
import TagTypes from "@/helpers/TagTypes";
import { doctorName } from "@/utils/getAvatar";
import type { IDashboardSummary } from "@/types";

export async function generateMetadata({ params }: PageProps<"/doctors/[id]">): Promise<Metadata> {
  const { id } = await params;
  const res = await fetchWithAuth<{ name: string }>(`/doctors/${id}`, { tags: [TagTypes.doctor(id)] });
  return { title: res.success ? `${doctorName(res.data.name)} · Doctors` : "Doctor not found" };
}

export default async function DoctorDetailPage({ params, searchParams }: PageProps<"/doctors/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const list = parseListParams(patientListParamsSchema, sp);
  const [doctor, patients, options, summary, deletePreview] = await Promise.all([
    getDoctor(id),
    getDoctorPatients(id, list),
    getDoctorFilterOptions(),
    fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] }),
    getDoctorDeletePreview(deleteParam(sp.delete) === id ? id : undefined),
  ]);
  const d = doctor.data;
  const hospitals = options.success ? options.data.hospitals : [];

  return (
    <>
      <Topbar
        crumbs={[{ label: "Doctors", href: "/doctors" }, { label: doctorName(d.name) }]}
        back={{ href: "/doctors", label: "Doctors" }}
        mobileActions={<DoctorActionsMenu doctor={d} hospitals={hospitals} />}
      />
      <main id="content" tabIndex={-1} className="page">
        <DoctorProfileCard doctor={d} hospitals={hospitals} deletePreview={deletePreview} />
        <DoctorPatientsView
          doctor={d}
          patients={patients.success ? patients.data : []}
          meta={patients.meta ?? { page: 1, limit: list.limit, total: 0, totalPage: 1 }}
          unassignedCount={summary.success ? summary.data.unassignedPatients : 0}
        />
      </main>
    </>
  );
}
