import { cn } from "@/lib/utils";

/** Main content grid (also used directly by pages without a header). On phones every button in the page
 *  is a 44px tap target (small ones 36px); page-header actions stay compact (36px, see PH_ACTS). */
export const PAGE =
  "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] [align-content:start] gap-5 px-8 pt-6 pb-8 md:max-[1200px]:px-6 md:max-[1200px]:pt-5 md:max-[1200px]:pb-7 max-md:gap-3.5 max-md:p-4 max-md:[&_[data-slot=button]:not([data-small])]:h-11 max-md:[&_[data-slot=button][data-small]]:h-9";

const PH_ACTS =
  "flex flex-none gap-2 max-md:has-[[data-slot=range-m]]:basis-full max-md:[&_[data-slot=button]]:h-9! max-md:[&_[data-slot=button]]:px-3! max-md:[&_[data-slot=button]]:text-[13px]! max-md:[&_[data-slot=button]]:rounded-dt-sm!";

interface PageWraperProps {
  title: string;
  description?: React.ReactNode;
  /** Right-aligned page actions (primary button, range control). */
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Page shell: serif title, one-line description and actions, then the page content on a 20px grid. */
const PageWraper: React.FC<PageWraperProps> = ({ title, description, actions, className, children }) => {
  return (
    <section data-slot="page" className={cn(PAGE, className)} aria-labelledby="page-title">
      <div className="flex items-end justify-between gap-4 max-md:flex-wrap max-md:items-center">
        <div>
          <h1 id="page-title" className={`m-0 font-display text-[36px] leading-[1.05] font-semibold tracking-[-0.025em] max-md:text-[30px]`}>
            {title}
          </h1>
          {description && <p className="mx-0 mt-1.5 mb-0 text-[14px] text-lighter-color">{description}</p>}
        </div>
        {actions && <div className={PH_ACTS}>{actions}</div>}
      </div>
      {children}
    </section>
  );
};

export default PageWraper;
