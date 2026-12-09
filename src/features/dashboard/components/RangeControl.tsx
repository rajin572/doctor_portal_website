"use client";

import PendingBar from "@/components/shared/PendingBar";
import ReusableTabs from "@/components/ui/CustomUi/ReusableTabs";
import ReuseFilterSelect from "@/components/ui/CustomUi/ReuseForm/ReuseFilterSelect";
import { useListNavigation } from "@/hooks/useListNavigation";
import { DASHBOARD_RANGES, type TDashboardRange } from "@/constants/patient";

const DEFAULTS = { range: "30d" };
const TABS = DASHBOARD_RANGES.map((r) => ({ value: r.value, label: r.label }));

/** Segmented control on desktop, a select on phones. Lives in the URL (?range=); the tap shows at once
 *  (optimistic) while the widgets re-render on the server. */
export default function RangeControl({ range: serverRange }: { range: TDashboardRange }) {
  const { searchParams, setParams, isPending } = useListNavigation(DEFAULTS);
  const wanted = searchParams.get("range");
  const range = (DASHBOARD_RANGES.some((r) => r.value === wanted) ? wanted : wanted ? serverRange : "30d") as TDashboardRange;
  return (
    <>
      <PendingBar pending={isPending} label="Updating dashboard" />
      <ReusableTabs className="hidden md:inline-flex" tabs={TABS} activeTab={range} ariaLabel="Date range" onChange={(v) => setParams({ range: v })} />
      <div data-slot="range-m" className="w-full md:hidden">
        <ReuseFilterSelect className="w-full justify-between" label="Range" value={range} options={TABS} allowClear={false} onChange={(v) => v && setParams({ range: v })} />
      </div>
    </>
  );
}
