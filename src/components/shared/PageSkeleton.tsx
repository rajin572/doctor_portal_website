/** Route loading.tsx skeletons: same shape as the final layout so nothing jumps (first navigation only). */
const Sk = ({ w, h = 12, style }: { w: number | string; h?: number; style?: React.CSSProperties }) => (
  <span className="sk" style={{ width: typeof w === "number" ? `${w}px` : w, height: h, ...style }} />
);

export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="ph">
        <div className="grid gap-2"><Sk w={200} h={34} /><Sk w={260} h={12} /></div>
        <Sk w={130} h={36} style={{ borderRadius: 10 }} />
      </div>
      <div className="tb-row"><Sk w={340} h={36} style={{ borderRadius: 10 }} /><Sk w={150} h={36} style={{ borderRadius: 10 }} /><Sk w={130} h={36} style={{ borderRadius: 10 }} /></div>
      <div className="panel">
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
  const card = (span: boolean, h: number) => (
    <div className={`card${span ? " span2" : ""}`} style={{ minHeight: h }}>
      <Sk w={span ? 320 : 200} h={14} />
      <Sk w={span ? 240 : 150} h={10} style={{ margin: "8px 0 18px" }} />
      <Sk w="100%" h={h - 90} style={{ borderRadius: 6 }} />
    </div>
  );
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="ph">
        <div className="grid gap-2"><Sk w={220} h={34} /><Sk w={280} h={12} /></div>
        <Sk w={330} h={38} style={{ borderRadius: 999 }} />
      </div>
      <StatsSkeleton />
      <div className="dash">{card(true, 318)}{card(false, 318)}{card(true, 340)}{card(false, 340)}</div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <section className="stats" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className={`stat${i === 4 ? " wide" : ""}`}><Sk w={80} /><Sk w={96} h={30} style={{ marginTop: 4 }} /><Sk w={130} h={10} style={{ marginTop: 6 }} /></div>
      ))}
    </section>
  );
}

export function CardSkeleton({ span = false, h = 318 }: { span?: boolean; h?: number }) {
  return (
    <div className={`card${span ? " span2" : ""}`} style={{ minHeight: h }} aria-hidden="true">
      <Sk w={span ? 320 : 200} h={14} />
      <Sk w={span ? 240 : 150} h={10} style={{ margin: "8px 0 18px" }} />
      <Sk w="100%" h={h - 90} style={{ borderRadius: 6 }} />
    </div>
  );
}
