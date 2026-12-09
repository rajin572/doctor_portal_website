import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";
import Topbar from "@/components/shared/Topbar";
import { PAGE } from "@/components/ui/CustomUi/PageWraper";
import { panel } from "@/styles/ui";

export default function DoctorNotFound() {
  return (
    <>
      <Topbar crumbs={[{ label: "Doctors", href: "/doctors" }, { label: "Not found" }]} back={{ href: "/doctors", label: "Doctors" }} />
      <main id="content" data-slot="page" className={PAGE}>
        <div className={panel} style={{ maxWidth: 640 }}>
          <EmptyState
            title="This doctor doesn't exist"
            line="The doctor may have been deleted, or the link is out of date. Check the list for the doctor you were looking for."
            action={
              <Button nativeButton={false} render={<Link href="/doctors" />}>
                <ArrowLeft size={16} aria-hidden="true" />
                Back to doctors
              </Button>
            }
          />
        </div>
      </main>
    </>
  );
}
