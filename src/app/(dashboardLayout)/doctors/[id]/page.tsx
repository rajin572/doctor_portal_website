import type { Metadata } from "next";
import Topbar from "@/components/shared/Topbar";
import { PAGE } from "@/components/ui/CustomUi/PageWraper";
import { DoctorActionsMenu, DoctorProfileCard } from "@/features/doctors/components/DoctorProfileCard";
import DoctorPatientsView from "@/features/doctors/components/DoctorPatientsView";
import { deleteParam, getDoctor, getDoctorDeletePreview, getDoctorFilterOptions, getDoctorPatients, getSummaryTotals } from "@/features/doctors/services/doctor.service";
import { patientListParamsSchema } from "@/features/patients/schema";
import { parseListParams } from "@/lib/listParams";
import { doctorName } from "@/utils/getAvatar";

export async function generateMetadata({ params }: PageProps<"/doctors/[id]">): Promise<Metadata> {
  const { id } = await params;
  // Same request as the page (memoized), so it runs once; a missing doctor gives the 404 page.
  const { data } = await getDoctor(id);
  return { title: `${doctorName(data.name)} · Doctors` };
}

export default async function DoctorDetailPage({ params, searchParams }: PageProps<"/doctors/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const list = parseListParams(patientListParamsSchema, sp);
  const [doctor, patients, options, summary, deletePreview] = await Promise.all([
    getDoctor(id),
    getDoctorPatients(id, list),
    getDoctorFilterOptions(),
    getSummaryTotals(),
    getDoctorDeletePreview(deleteParam(sp.delete) === id ? id : undefined),
  ]);
  const d = doctor.data;
  const hospitals = options.data.hospitals;

  return (
    <>
      <Topbar
        crumbs={[{ label: "Doctors", href: "/doctors" }, { label: doctorName(d.name) }]}
        back={{ href: "/doctors", label: "Doctors" }}
        mobileActions={<DoctorActionsMenu doctor={d} hospitals={hospitals} />}
      />
      <main id="content" tabIndex={-1} data-slot="page" className={PAGE}>
        <DoctorProfileCard doctor={d} hospitals={hospitals} deletePreview={deletePreview} />
        <DoctorPatientsView
          doctor={d}
          patients={patients.data}
          meta={patients.meta ?? { page: 1, limit: list.limit, total: 0, totalPage: 1 }}
          unassignedCount={summary.unassignedPatients}
        />
      </main>
    </>
  );
}
