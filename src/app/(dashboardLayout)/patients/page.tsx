import type { Metadata } from "next";
import PageWraper from "@/components/ui/CustomUi/PageWraper";
import Topbar from "@/components/shared/Topbar";
import { mono } from "@/styles/ui";
import PatientsView, { AddPatientButton } from "@/features/patients/components/PatientsView";
import { getDoctorName, getPatients } from "@/features/patients/services/patient.service";
import { patientListParamsSchema } from "@/features/patients/schema";
import { parseListParams } from "@/lib/listParams";
import { getSummaryTotals } from "@/features/doctors/services/doctor.service";
import { formatNumber } from "@/utils/dateFormet";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: PageProps<"/patients">) {
  const params = parseListParams(patientListParamsSchema, await searchParams);
  const [list, doctorLabel, summary] = await Promise.all([
    getPatients(params),
    getDoctorName(params.doctor),
    getSummaryTotals(),
  ]);
  const total = summary.totalPatients;
  const unassigned = summary.unassignedPatients;

  return (
    <>
      <Topbar crumbs={[{ label: "Patients" }]} />
      <main id="content" tabIndex={-1} className="contents">
        <PageWraper
          title="Patients"
          description={
            <>
              <span className={mono}>{formatNumber(total)}</span> patients, <span className={mono}>{formatNumber(unassigned)}</span> unassigned
            </>
          }
          actions={<AddPatientButton />}
        >
          <PatientsView
            patients={list.data}
            meta={list.meta ?? { page: 1, limit: params.limit, total: 0, totalPage: 1 }}
            doctorLabel={doctorLabel}
            unassignedCount={unassigned}
          />
        </PageWraper>
      </main>
    </>
  );
}
