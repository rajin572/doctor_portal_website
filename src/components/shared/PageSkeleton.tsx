import { cn } from "@/lib/utils";
import { card, panel, sk } from "@/styles/ui";
import { dash, span2, stat, statWide, stats } from "@/features/dashboard/styles";

/** Route loading.tsx skeletons: same shape as the final layout so nothing jumps (first navigation only). */

/* mirrors PageWraper: the page grid and its header row */
const page = "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] [align-content:start] gap-5 px-8 pt-6 pb-8 md:max-[1200px]:px-6 md:max-[1200px]:pt-5 md:max-[1200px]:pb-7 max-md:gap-3.5 max-md:p-4";
const ph = "flex items-end justify-between gap-4 max-md:flex-wrap max-md:items-center";
const Sk = ({ w, h = 12, style }: { w: number | string; h?: number; style?: React.CSSProperties }) => (
  <span className={sk} style={{ width: typeof w === "number" ? `${w}px` : w, height: h, ...style }} />
);

export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className={page} data-slot="page" aria-busy="true" aria-label="Loading">
      <div className={ph}>
        <div className="grid gap-2"><Sk w={200} h={34} /><Sk w={260} h={12} /></div>
        <Sk w={130} h={36} style={{ borderRadius: 10 }} />
      </div>
      <div className="flex flex-wrap items-center gap-2"><Sk w={340} h={36} style={{ borderRadius: 10 }} /><Sk w={150} h={36} style={{ borderRadius: 10 }} /><Sk w={130} h={36} style={{ borderRadius: 10 }} /></div>
      <div className={panel}>
        <div style={{ height: 40, background: "var(--color-input-color)", borderBottom: "1px solid var(--color-line-color)" }} />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-4" style={{ height: 52, borderBottom: "1px solid var(--color-line-color)" }}>
            <Sk w={32} h={32} style={{ borderRadius: 9 }} />
            <div className="grid gap-1.5"><Sk w={150} /><Sk w={110} h={10} /></div>
            <Sk w={90} style={{ marginLeft: "auto" }} />
            <Sk w={70} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  const box = (span: boolean, h: number) => (
    <div className={cn(card, span && span2)} style={{ minHeight: h }}>
      <Sk w={span ? 320 : 200} h={14} />
      <Sk w={span ? 240 : 150} h={10} style={{ margin: "8px 0 18px" }} />
      <Sk w="100%" h={h - 90} style={{ borderRadius: 6 }} />
    </div>
  );
  return (
    <div className={page} data-slot="page" aria-busy="true" aria-label="Loading">
      <div className={ph}>
        <div className="grid gap-2"><Sk w={220} h={34} /><Sk w={280} h={12} /></div>
        <Sk w={330} h={38} style={{ borderRadius: 999 }} />
      </div>
      <StatsSkeleton />
      <div className={dash}>{box(true, 318)}{box(false, 318)}{box(true, 340)}{box(false, 340)}</div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <section className={stats} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className={cn(stat, i === 4 && statWide)}><Sk w={80} /><Sk w={96} h={30} style={{ marginTop: 4 }} /><Sk w={130} h={10} style={{ marginTop: 6 }} /></div>
      ))}
    </section>
  );
}

export function CardSkeleton({ span = false, h = 318 }: { span?: boolean; h?: number }) {
  return (
    <div className={cn(card, span && span2)} style={{ minHeight: h }} aria-hidden="true">
      <Sk w={span ? 320 : 200} h={14} />
      <Sk w={span ? 240 : 150} h={10} style={{ margin: "8px 0 18px" }} />
      <Sk w="100%" h={h - 90} style={{ borderRadius: 6 }} />
    </div>
  );
}
