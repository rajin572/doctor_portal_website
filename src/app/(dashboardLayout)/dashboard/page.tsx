import type { Metadata } from "next";
import { Suspense } from "react";
import PageWraper from "@/components/ui/CustomUi/PageWraper";
import Topbar from "@/components/shared/Topbar";
import { CardSkeleton, StatsSkeleton } from "@/components/shared/PageSkeleton";
import RangeControl from "@/features/dashboard/components/RangeControl";
import { ConditionCard, PerDoctorCard, SpecializationCard, SummaryCards, TrendsCard } from "@/features/dashboard/components/Widgets";
import { resolveRange } from "@/features/dashboard/services/dashboard.service";
import { DASHBOARD_RANGES, type TDashboardRange } from "@/constants/patient";
import { fetchWithAuth } from "@/lib/fetchWraper";
import TagTypes from "@/helpers/TagTypes";
import { formatDate, formatShort } from "@/utils/dateFormet";
import type { IDashboardSummary } from "@/types";
import { mono } from "@/styles/ui";
import { dash } from "@/features/dashboard/styles";

export const metadata: Metadata = { title: "Dashboard" };

/* Each widget is an async server component in its own Suspense boundary: all fetches start in
   parallel and stream in as they resolve; one failing widget doesn't block the others (ADR-005). */
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const sp = await searchParams;
  const range = (DASHBOARD_RANGES.some((r) => r.value === sp.range) ? sp.range : "30d") as TDashboardRange;
  const [r, summary] = await Promise.all([
    resolveRange(range),
    fetchWithAuth<IDashboardSummary>("/dashboard/summary", { tags: [TagTypes.dashboard] }),
  ]);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: r.tz, hour: "2-digit", minute: "2-digit" }).format(new Date());
  const empty = summary.success && summary.data.totalDoctors === 0 && summary.data.totalPatients === 0;
  const description = empty ? (
    "No data yet. The charts fill in as you add doctors and patients."
  ) : range === "12m" ? (
    <><span className={mono}>{formatDate(r.from)}</span> to <span className={mono}>{formatDate(r.to)}</span></>
  ) : (
    <><span className={mono}>{formatShort(r.from)}</span> to <span className={mono}>{formatDate(r.to)}</span>, updated at <span className={mono}>{time}</span></>
  );

  return (
    <>
      <Topbar crumbs={[{ label: "Dashboard" }]} />
      <main id="content" tabIndex={-1} className="contents">
        <PageWraper title="Dashboard" description={description} actions={<RangeControl range={range} />}>
          <Suspense fallback={<StatsSkeleton />}>
            <SummaryCards range={r} />
          </Suspense>
          <div className={dash}>
            <Suspense fallback={<CardSkeleton span />}>
              <TrendsCard range={r} />
            </Suspense>
            <Suspense fallback={<CardSkeleton />}>
              <ConditionCard />
            </Suspense>
            <Suspense fallback={<CardSkeleton span h={340} />}>
              <PerDoctorCard totalDoctors={summary.success ? summary.data.totalDoctors : undefined} />
            </Suspense>
            <Suspense fallback={<CardSkeleton h={340} />}>
              <SpecializationCard />
            </Suspense>
          </div>
        </PageWraper>
      </main>
    </>
  );
}
