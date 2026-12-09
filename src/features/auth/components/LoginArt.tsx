import { Activity } from "lucide-react";

/** ECG trace on chart-paper grid: the one picture in the product. A highlight runs the trace every 2.4s (static under reduced motion). */
const ecgPath = (w: number, h: number, beat: number) => {
  const base = h * 0.55;
  let d = `M0 ${base}`;
  for (let x = 0; x < w; x += beat) {
    d += ` L${x + 40} ${base} Q${x + 50} ${base - 10} ${x + 60} ${base} L${x + 72} ${base} L${x + 77} ${base + 10} L${x + 84} ${h * 0.06} L${x + 92} ${base + 34} L${x + 98} ${base} L${x + 122} ${base} Q${x + 138} ${base - 22} ${x + 154} ${base} L${x + beat} ${base}`;
  }
  return d;
};

export default function LoginArt() {
  const w = 760, h = 220, beat = 190;
  const d = ecgPath(w * 1.5, h, beat);
  return (
    <div className="relative flex flex-col justify-between overflow-hidden bg-sidebar bg-[linear-gradient(rgb(201_217_214/.07)_1px,transparent_1px),linear-gradient(90deg,rgb(201_217_214/.07)_1px,transparent_1px),linear-gradient(rgb(201_217_214/.035)_1px,transparent_1px),linear-gradient(90deg,rgb(201_217_214/.035)_1px,transparent_1px)] bg-size-[40px_40px,40px_40px,8px_8px,8px_8px] px-12 py-10 text-sidebar-active max-md:min-h-[260px] max-md:px-5 max-md:pt-5 max-md:pb-6">
      <div className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap text-sidebar-active">
        <span className="grid size-7 flex-none place-items-center rounded-[7px] bg-sidebar-active text-sidebar"><Activity size={16} aria-hidden="true" /></span>
        <span>Doctor Tracker</span>
      </div>
      <svg className="absolute inset-x-0 top-[46%] h-[220px] w-full max-md:top-14 max-md:h-[100px]" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={d} fill="none" stroke="#8fb0ab" strokeOpacity=".55" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path
          className="animate-ecg"
          d={d}
          fill="none"
          stroke="#f6f4ef"
          strokeWidth="2.25"
          strokeLinejoin="round"
          strokeDasharray={`${beat * 1.15} ${w * 3}`}
          style={{ ["--ecg-from" as string]: `${beat * 1.15}`, ["--ecg-to" as string]: `${-w * 1.2}` } as React.CSSProperties}
          strokeDashoffset={-beat * 2.6}
        />
      </svg>
      <div className="relative z-1 grid gap-6">
        <h2 className="relative z-1 m-0 max-w-[12ch] text-[44px] leading-[1.05] font-semibold tracking-[-0.03em] max-md:max-w-[14ch] max-md:text-[30px]">Every doctor, every patient, one record.</h2>
        <div className="relative z-1 flex gap-4 text-[13px] text-sidebar-muted max-md:hidden">
          <span>Admin portal</span>
          <span>Access is limited to clinic administrators</span>
        </div>
      </div>
    </div>
  );
}
