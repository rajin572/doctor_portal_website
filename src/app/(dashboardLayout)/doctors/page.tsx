import type { Metadata } from "next";
import PageWraper from "@/components/ui/CustomUi/PageWraper";
import Topbar from "@/components/shared/Topbar";
import { mono } from "@/styles/ui";
import DoctorsView, { AddDoctorButton } from "@/features/doctors/components/DoctorsView";
import { deleteParam, getDoctorDeletePreview, getDoctorFilterOptions, getDoctors, getSummaryTotals } from "@/features/doctors/services/doctor.service";
import { doctorListParamsSchema } from "@/features/doctors/schema";
import { parseListParams } from "@/lib/listParams";
import { formatNumber } from "@/utils/dateFormet";

export const metadata: Metadata = { title: "Doctors" };

export default async function DoctorsPage({ searchParams }: PageProps<"/doctors">) {
  const sp = await searchParams;
  const params = parseListParams(doctorListParamsSchema, sp);
  const [list, options, summary, deletePreview] = await Promise.all([
    getDoctors(params),
    getDoctorFilterOptions(),
    getSummaryTotals(),
    getDoctorDeletePreview(deleteParam(sp.delete)),
  ]);
  const filterOptions = options.data;
  const totalDoctors = summary.totalDoctors;
  const hospitals = summary.totalHospitals;

  return (
    <>
      <Topbar crumbs={[{ label: "Doctors" }]} />
      <main id="content" tabIndex={-1} className="contents">
        <PageWraper
          title="Doctors"
          description={
            totalDoctors ? (
              <>
                <span className={mono}>{formatNumber(totalDoctors)}</span> doctors across <span className={mono}>{hospitals}</span> hospitals
              </>
            ) : (
              "No doctors yet"
            )
          }
          actions={<AddDoctorButton hospitals={filterOptions.hospitals} />}
        >
          <DoctorsView
            doctors={list.data}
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
