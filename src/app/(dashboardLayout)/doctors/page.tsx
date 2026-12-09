import type { Metadata } from "next";
import PageWraper from "@/components/ui/CustomUi/PageWraper";
import Topbar from "@/components/shared/Topbar";
import DoctorsView, { AddDoctorButton } from "@/features/doctors/components/DoctorsView";
import { deleteParam, getDoctorDeletePreview, getDoctorFilterOptions, getDoctors } from "@/features/doctors/services/doctor.service";
import { doctorListParamsSchema } from "@/features/doctors/schema";
import { parseListParams } from "@/lib/listParams";
import { fetchWithAuth } from "@/lib/fetchWraper";
import TagTypes from "@/helpers/TagTypes";
import { formatNumber } from "@/utils/dateFormet";
import { SPECIALIZATIONS } from "@/constants/specializations";
import type { IDashboardSummary } from "@/types";

export const metadata: Metadata = { title: "Doctors" };

export default async function DoctorsPage({ searchParams }: PageProps<"/doctors">) {
  const sp = await searchParams;
  const params = parseListParams(doctorListParamsSchema, sp);
  const [list, options, summary, deletePreview] = await Promise.all([
    getDoctors(params),
    getDoctorFilterOptions(),
    fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] }),
    getDoctorDeletePreview(deleteParam(sp.delete)),
  ]);
  const filterOptions = options.success ? options.data : { specializations: [...SPECIALIZATIONS], hospitals: [] };
  const totalDoctors = summary.success ? summary.data.totalDoctors : list.meta?.total ?? 0;
  const hospitals = summary.success ? summary.data.totalHospitals : filterOptions.hospitals.length;

  return (
    <>
      <Topbar crumbs={[{ label: "Doctors" }]} />
      <main id="content" tabIndex={-1} className="contents">
        <PageWraper
          title="Doctors"
          description={
            totalDoctors ? (
              <>
                <span className="mono">{formatNumber(totalDoctors)}</span> doctors across <span className="mono">{hospitals}</span> hospitals
              </>
            ) : (
              "No doctors yet"
            )
          }
          actions={<AddDoctorButton hospitals={filterOptions.hospitals} />}
        >
          <DoctorsView
            doctors={list.success ? list.data : []}
            meta={list.meta ?? { page: 1, limit: params.limit, total: 0, totalPage: 1 }}
            filterOptions={filterOptions}
            totalDoctors={totalDoctors}
            deletePreview={deletePreview}
          />
        </PageWraper>
      </main>
    </>
  );
}
