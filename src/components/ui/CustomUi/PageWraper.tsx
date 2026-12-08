import { cn } from "@/lib/utils";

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
    <section className={cn("page", className)} aria-labelledby="page-title">
      <div className="ph">
        <div>
          <h1 id="page-title">{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="acts">{actions}</div>}
      </div>
      {children}
    </section>
  );
};

export default PageWraper;
