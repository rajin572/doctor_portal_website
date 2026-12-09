import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import TrendChart from "@/components/charts/TrendChart";
import Donut from "@/components/charts/Donut";
import HBars from "@/components/charts/HBars";
import WidgetError from "./WidgetError";
import { getBreakdowns, getPatientsPerDoctor, getSummary, getTrends } from "../services/dashboard.service";
import { CONDITIONS, CONDITION_META, type TCondition } from "@/constants/patient";
import { SPECIALIZATIONS } from "@/constants/specializations";
import { formatNumber, formatShort } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import type { IDashboardSummary, ITrendPoint } from "@/types";
import { card, cardSub, cardTitle, mono } from "@/styles/ui";
import { cn } from "@/lib/utils";
import { span2, stat, statWide, stats } from "../styles";

type Range = { from: string; to: string; tz: string; granularity: string; def: { value: string; label: string; days: number } };

const go = "inline-flex items-center gap-[3px] text-[13px] font-medium text-secondary-color hover:underline hover:underline-offset-[3px]";
const wempty = "grid min-h-[160px] flex-1 place-content-center justify-items-center gap-1 rounded-[6px] border border-dashed border-line-color p-4 text-center text-[13px] text-lighter-color";
const wemptyB = "text-[14px] font-medium text-base-color";
const legendI = "mr-1.5 inline-block h-0.5 w-3.5 align-middle";

const Delta = ({ pct, label }: { pct: number | null; label: string }) =>
  pct == null ? (
    <span>{label}</span>
  ) : (
    <>
      <span className={cn("inline-flex items-center gap-0.5 text-[12.5px] font-semibold tabular-nums", pct > 0 ? "text-success-color" : pct < 0 ? "text-error-color" : "text-lighter-color")}>
        {pct > 0 ? <ArrowUp size={12} aria-hidden="true" /> : pct < 0 ? <ArrowDown size={12} aria-hidden="true" /> : null}
        {Math.abs(pct).toFixed(1)}%
      </span>
      <span>{label}</span>
    </>
  );

const periodWord = (r: Range) => (r.def.value === "12m" ? "12 months" : `${r.def.days} days`);

/** Stat strip: five cards in one divided panel, no icons. */
export async function SummaryCards({ range }: { range: Range }) {
  const res = await getSummary(range);
  if (!res.success) return <WidgetError title="Summary" what="the summary" span />;
  const s = res.data;
  const cards: { l: string; v: string; m: React.ReactNode; crit?: boolean; wide?: boolean }[] = [
    { l: "Doctors", v: formatNumber(s.totalDoctors), m: s.totalDoctors ? <span><span className={mono}>+{s.newDoctors.current}</span> joined in {periodWord(range)}</span> : "No doctors yet" },
    { l: "Patients", v: formatNumber(s.totalPatients), m: s.totalPatients ? "All time" : "No patients yet" },
    {
      l: "New patients",
      v: formatNumber(s.newPatients.current),
      m: s.newPatients.changePct == null ? <span>{s.totalPatients ? "no earlier data to compare" : "nothing to compare"}</span> : <Delta pct={s.newPatients.changePct} label={`vs previous ${periodWord(range)}`} />,
    },
    { l: "Critical", v: formatNumber(s.criticalPatients), crit: s.criticalPatients > 0, m: s.criticalPatients ? <Link href="/patients?condition=critical" className={go}>View critical <ArrowRight size={13} aria-hidden="true" /></Link> : "None" },
    { l: "Unassigned", v: formatNumber(s.unassignedPatients), wide: true, m: s.unassignedPatients ? <Link href="/patients?doctor=unassigned" className={go}>Assign <ArrowRight size={13} aria-hidden="true" /></Link> : "None" },
  ];
  return (
    <section className={stats} aria-label="Summary">
      {cards.map((c) => (
        <div key={c.l} className={cn(stat, c.wide && statWide)}>
          <div className="flex items-center justify-between gap-2 text-[13px] whitespace-nowrap text-lighter-color max-md:[&_svg]:hidden"><span>{c.l}</span></div>
          <div className={cn("font-display text-[40px] leading-none font-semibold tracking-[-0.02em] lining-nums max-md:text-[32px]", c.crit && "text-error-color")}>{c.v}</div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] text-lighter-color">{c.m}</div>
        </div>
      ))}
    </section>
  );
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthLabel = (k: string, withYear: boolean) => `${MON[Number(k.slice(5, 7)) - 1]}${withYear ? ` ${k.slice(0, 4)}` : ""}`;
const spread = (n: number, count: number) => {
  if (n <= 1) return [0];
  const idx = Array.from({ length: count }, (_, i) => Math.round((i * (n - 1)) / (count - 1)));
  return [...new Set(idx)];
};

/** Admissions trend: the title states the finding; previous period as a ghost line; doctors joined as bars. */
export async function TrendsCard({ range }: { range: Range }) {
  const [trends, summary] = await Promise.all([getTrends(range), getSummary(range)]);
  if (!trends.success || !summary.success) return <WidgetError title="Admissions" what="admissions" span />;
  const pts: ITrendPoint[] = trends.data;
  const s: IDashboardSummary = summary.data;
  const cur = pts.map((p) => p.patients);
  const total = cur.reduce((a, b) => a + b, 0);
  const doctors = pts.reduce((a, p) => a + p.doctors, 0);
  const monthly = range.granularity === "month";
  const per = range.granularity === "month" ? "per month" : range.granularity === "week" ? "per week" : "per day";

  if (!total && !doctors) {
    return (
      <div className={cn(card, span2)}>
        <h2 className={cardTitle}>Admissions</h2>
        <p className={cardSub}>Last {periodWord(range)}</p>
        <div className={wempty}><b className={wemptyB}>No admissions in this period</b><span>Add a doctor, then admit patients to see the trend here.</span></div>
      </div>
    );
  }

  const prev = pts.every((p) => p.previousPatients !== null) ? pts.map((p) => p.previousPatients ?? 0) : null;
  const completeIdx = cur.length > 1 ? cur.length - 2 : 0;
  const peakIndex = cur.slice(0, completeIdx + 1).reduce((best, v, i, arr) => (v > arr[best] ? i : best), 0);
  const labels = pts.map((p, i) => (monthly ? monthLabel(p.period, i === 0 || i === pts.length - 1) : formatShort(p.period)));
  const peakText = monthly ? `Peak of ${formatNumber(cur[peakIndex])} in ${monthLabel(pts[peakIndex].period, false)}` : `Peak of ${formatNumber(cur[peakIndex])} ${range.granularity === "week" ? "in the week of" : "on"} ${formatShort(pts[peakIndex].period)}`;

  let title: string;
  if (!monthly && s.newPatients.changePct != null) {
    const p = s.newPatients.changePct;
    title = p === 0 ? `Admissions are level with the previous ${periodWord(range)}` : `Admissions are ${p > 0 ? "up" : "down"} ${Math.abs(p).toFixed(1)}% on the previous ${periodWord(range)}`;
  } else if (monthly && cur.length > 3) {
    const first = cur[1] || cur[0];
    const last = cur[cur.length - 2];
    const change = first ? Math.round(((last - first) / first) * 100) : 0;
    title = change === 0 ? "Monthly admissions are steady over the year" : `Monthly admissions are ${change > 0 ? "up" : "down"} ${Math.abs(change)}% since ${monthLabel(pts[1].period, false)}`;
  } else title = `Admissions over the last ${periodWord(range)}`;

  const currentName = monthly ? "Patients" : "This period";
  const previousName = `Previous ${periodWord(range)}`;
  const aria = `Patients admitted ${per}, ${labels[0]} to ${labels[labels.length - 1]}${prev ? ", with the previous period for comparison" : ""}`;

  return (
    <div className={cn(card, span2)}>
      <h2 className={cardTitle}>{title}</h2>
      <p className={cardSub}>
        <span className={mono}>{formatNumber(total)}</span> patients admitted and <span className={mono}>{formatNumber(doctors)}</span> {doctors === 1 ? "doctor" : "doctors"} joined, {per}
      </p>
      <div className="hidden md:block">
        <TrendChart id="trend-d" width={712} current={cur} previous={prev} bars={pts.map((p) => p.doctors)} labels={labels} labelIdx={spread(cur.length, monthly ? 7 : 5)} peak={{ index: peakIndex, text: peakText }} partialLast currentName={currentName} previousName={previousName} ariaLabel={aria} />
      </div>
      <div className="md:hidden">
        <TrendChart id="trend-m" width={324} height={200} compact current={cur} previous={prev} bars={pts.map((p) => p.doctors)} labels={labels} labelIdx={spread(cur.length, 3)} peak={{ index: peakIndex, text: peakText }} partialLast currentName={currentName} previousName={previousName} ariaLabel={aria} />
      </div>
      <div className="mt-2 flex flex-wrap gap-3.5 text-[12.5px] text-lighter-color">
        <span><i className={legendI} style={{ background: "var(--chart-1)" }} />{monthly ? "Patients admitted" : "This period"}</span>
        {prev && <span><i className={cn(legendI, "bg-[repeating-linear-gradient(90deg,var(--chart-3)_0_4px,transparent_4px_7px)]")} />{previousName}</span>}
        <span><i className={cn(legendI, "size-2 rounded-[1.5px] bg-(--chart-2)")} />Doctors joined</span>
        <span><i className={cn(legendI, "bg-[repeating-linear-gradient(90deg,var(--chart-1)_0_3px,transparent_3px_6px)]")} />{monthly ? "This month, to date" : range.granularity === "week" ? "This week, so far" : "Today, so far"}</span>
      </div>
    </div>
  );
}

/** Condition donut; title states the critical share. */
export async function ConditionCard() {
  const res = await getBreakdowns();
  if (!res.success) return <WidgetError title="By condition" what="the condition breakdown" />;
  const counts = Object.fromEntries(CONDITIONS.map((c) => [c, res.data.byCondition.find((b) => b.condition === c)?.count ?? 0])) as Record<TCondition, number>;
  const total = CONDITIONS.reduce((a, c) => a + counts[c], 0);
  if (!total) return <div className={card}><h2 className={cardTitle}>By condition</h2><p className={cardSub}>All patients</p><div className={wempty}><b className={wemptyB}>No patients yet</b></div></div>;
  const share = Math.round((counts.critical / total) * 100);
  return (
    <div className={card}>
      <h2 className={cardTitle}>{share}% of patients are {CONDITION_META.critical.label.toLowerCase()}</h2>
      <p className={cardSub}>Current condition of all <span className={mono}>{formatNumber(total)}</span> patients</p>
      <Donut counts={counts} />
    </div>
  );
}

/** Top 10 doctors by patient count; bars link to the doctor. Unassigned are not counted. */
export async function PerDoctorCard({ totalDoctors }: { totalDoctors?: number }) {
  const res = await getPatientsPerDoctor();
  if (!res.success) return <WidgetError title="Patients per doctor" what="patients per doctor" span />;
  const rows = res.data;
  if (!rows.length) return <div className={cn(card, span2)}><h2 className={cardTitle}>Patients per doctor</h2><p className={cardSub}>Top 10</p><div className={wempty}><b className={wemptyB}>No patients assigned yet</b></div></div>;
  return (
    <div className={cn(card, span2)}>
      <h2 className={cardTitle}>{doctorName(rows[0].name)} carries the most patients</h2>
      <p className={cardSub}>Top {rows.length}{totalDoctors ? <> of <span className={mono}>{formatNumber(totalDoctors)}</span> doctors</> : null}. Unassigned patients are not counted.</p>
      <HBars rows={rows.map((r) => ({ label: doctorName(r.name), value: r.count, href: `/doctors/${r.doctorId}` }))} />
    </div>
  );
}

/** Doctors by specialization (top 8) with a plain note about the rest. */
export async function SpecializationCard() {
  const res = await getBreakdowns();
  if (!res.success) return <WidgetError title="Doctors by specialization" what="specializations" />;
  const list = res.data.bySpecialization;
  const total = list.reduce((a, b) => a + b.count, 0);
  if (!total) return <div className={card}><h2 className={cardTitle}>Doctors by specialization</h2><p className={cardSub}>All doctors</p><div className={wempty}><b className={wemptyB}>No doctors yet</b></div></div>;
  const top = list.slice(0, 8);
  const rest = list.slice(8);
  const missing = SPECIALIZATIONS.filter((s) => !list.some((b) => b.specialization === s));
  const restMax = rest.length ? Math.max(...rest.map((r) => r.count)) : 0;
  const note = [
    rest.length ? `${rest.length} more ${rest.length === 1 ? "specialization has" : "specializations have"} ${restMax <= 2 ? "1 or 2 doctors" : `up to ${restMax} doctors`}.` : "",
    missing.length ? `${missing.slice(0, 2).join(" and ")}${missing.length > 2 ? ` and ${missing.length - 2} more` : ""} ${missing.length === 1 ? "has" : "have"} none yet.` : "",
  ].filter(Boolean).join(" ");
  return (
    <div className={card}>
      <h2 className={cardTitle}>{top[0].specialization} has the most doctors</h2>
      <p className={cardSub}><span className={mono}>{formatNumber(total)}</span> doctors across <span className={mono}>{list.length}</span> specializations</p>
      <HBars muted rows={top.map((b) => ({ label: b.specialization, value: b.count }))} max={Math.max(6, top[0].count)} />
      {note && <p className="mt-2.5 mb-0 text-[12.5px] text-lighter-color">{note}</p>}
    </div>
  );
}
