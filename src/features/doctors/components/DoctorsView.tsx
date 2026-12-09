"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableTable, { ROW_FLASH } from "@/components/ui/CustomUi/ReuseableTable";
import ReuseSearchInput from "@/components/ui/CustomUi/ReuseForm/ReuseSearchInput";
import ReuseFilterSelect, { type FilterOption } from "@/components/ui/CustomUi/ReuseForm/ReuseFilterSelect";
import { DateFilter } from "@/components/ui/CustomUi/ReuseForm/ReuseDatePicker";
import ListToolbar from "@/components/shared/ListToolbar";
import PendingBar from "@/components/shared/PendingBar";
import EmptyState from "@/components/shared/EmptyState";
import FilterChips, { type Chip } from "@/components/shared/FilterChips";
import { useListNavigation } from "@/hooks/useListNavigation";
import { useFlash } from "@/hooks/useFlash";
import { formatDate, formatNumber } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { doctorColumns } from "./columns";
import { DoctorCard } from "./DoctorCard";
import DoctorForm from "./DoctorForm";
import DeleteDoctorDialog from "./DeleteDoctorDialog";
import { DOCTOR_LIST_DEFAULTS, doctorListParamsSchema } from "../schema";
import { cn } from "@/lib/utils";
import { mcards, mono, mpager, panel, tbSep } from "@/styles/ui";
import type { IDeletePreview, IDoctorFilterOptions, IDoctorListItem, IMeta } from "@/types";

interface DoctorsViewProps {
  doctors: IDoctorListItem[];
  meta: IMeta;
  filterOptions: IDoctorFilterOptions;
  totalDoctors: number;
  /** Server-rendered preview when the URL has `?delete=<id>`. */
  deletePreview: IDeletePreview | null;
}

/** Doctors list: toolbar + table (cards on phones), edit modal, delete dialog. URL holds every filter. */
export default function DoctorsView({ doctors, meta, filterOptions, totalDoctors, deletePreview }: DoctorsViewProps) {
  const router = useRouter();
  const { params, searchParams, setParams, resetFilters, isPending } = useListNavigation(DOCTOR_LIST_DEFAULTS, doctorListParamsSchema);
  const flashId = useFlash();
  const [editing, setEditing] = useState<IDoctorListItem | null>(null);
  const [adding, setAdding] = useState(false);

  const specOptions: FilterOption[] = useMemo(() => filterOptions.specializations.map((s) => ({ value: s, label: s })), [filterOptions.specializations]);
  const hospitalOptions: FilterOption[] = useMemo(() => filterOptions.hospitals.map((h) => ({ value: h, label: h })), [filterOptions.hospitals]);
  const onEdit = useCallback((d: IDoctorListItem) => setEditing(d), []);
  // The delete dialog lives in the URL (?delete=<id>) so the server renders its preview; the optimistic URL opens it at once.
  const deleteId = searchParams.get("delete");
  const onDelete = useCallback((d: IDoctorListItem) => setParams({ delete: d._id }, { keepPage: true }), [setParams]);
  const columns = useMemo(() => doctorColumns({ onEdit, onDelete }), [onEdit, onDelete]);
  const closeDelete = useCallback(() => setParams({ delete: undefined }, { keepPage: true }), [setParams]);

  const chips: Chip[] = [
    ...(params.searchTerm ? [{ key: "searchTerm", label: `“${params.searchTerm}”` }] : []),
    ...(params.specialization ? [{ key: "specialization", label: params.specialization }] : []),
    ...(params.hospital ? [{ key: "hospital", label: params.hospital }] : []),
    ...(params.from ? [{ key: "from", label: `Joined from ${formatDate(params.from)}` }] : []),
    ...(params.to ? [{ key: "to", label: `Joined to ${formatDate(params.to)}` }] : []),
  ];
  const filterChips = chips.filter((c) => c.key !== "searchTerm");

  const search = (
    <ReuseSearchInput placeholder="Search name, email, phone or hospital" defaultValue={params.searchTerm} setSearch={(v) => setParams({ searchTerm: v })} />
  );
  const filters = (
    <>
      <ReuseFilterSelect label="Specialization" value={params.specialization} options={specOptions} onChange={(v) => setParams({ specialization: v })} />
      <ReuseFilterSelect label="Hospital" value={params.hospital} options={hospitalOptions} onChange={(v) => setParams({ hospital: v })} width={280} />
      <span className={cn(tbSep, "hidden md:block")} />
      <DateFilter label="Joined from" value={params.from} onChange={(v) => setParams({ from: v })} />
      <DateFilter label="Joined to" value={params.to} min={params.from} onChange={(v) => setParams({ to: v })} />
    </>
  );

  if (totalDoctors === 0) {
    return (
      <>
        <div className={panel}>
          <EmptyState title="No doctors yet" line="Add the first doctor to start tracking their patients." action={<Button onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" />Add doctor</Button>} />
        </div>
        <DoctorForm open={adding} onOpenChange={setAdding} hospitals={filterOptions.hospitals} />
      </>
    );
  }

  const noResults = (
    <EmptyState
      title="No doctors match these filters"
      line={params.searchTerm ? <>Nothing matches <b>“{params.searchTerm}”</b> with the filters below. Check the spelling or remove a filter.</> : "No doctors match this combination. Remove a filter to see more."}
      extra={<FilterChips chips={chips} label={false} />}
      action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>}
    />
  );

  return (
    <>
      <PendingBar pending={isPending} />
      <ListToolbar search={search} filters={filters} chips={filterChips} onRemoveChip={(k) => setParams({ [k]: undefined })} onClear={resetFilters} />

      <div className="hidden md:block">
        <ReusableTable
          data={doctors}
          columns={columns}
          getRowKey={(d) => d._id}
          rowClassName={(d) => (d._id === flashId ? ROW_FLASH : undefined)}
          onRowClick={(d) => router.push(`/doctors/${d._id}`)}
          rowLabel={(d) => `Open ${doctorName(d.name)}`}
          pending={isPending}
          emptyState={noResults}
          caption="Doctors"
          pagination
          currentPage={meta.page}
          limit={meta.limit}
          total={meta.total}
          setCurrentPage={(page) => setParams({ page })}
          onLimitChange={(limit) => setParams({ limit })}
        />
      </div>

      <div className="md:hidden">
        {doctors.length ? (
          <>
            <div className={cn(mcards, "[&[aria-busy=true]>article]:opacity-55")} aria-busy={isPending || undefined}>
              {doctors.map((d) => (
                <DoctorCard key={d._id} d={d} flash={d._id === flashId} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </div>
            <div className={cn(mpager, "[&_[data-slot=button]:not([data-small])]:h-11")}>
              {meta.total > doctors.length && meta.limit < 50 ? (
                <>
                  <Button variant="secondary" block onClick={() => setParams({ limit: Math.min(50, meta.limit + 10), page: undefined })} loading={isPending} loadingText="Loading…">
                    Show {Math.min(10, meta.total - doctors.length)} more
                  </Button>
                  <span><span className={mono}>{doctors.length}</span> of <span className={mono}>{formatNumber(meta.total)}</span> doctors</span>
                </>
              ) : meta.total > doctors.length ? (
                <div className="flex w-full items-center justify-between">
                  <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => setParams({ page: meta.page - 1 })}>Previous</Button>
                  <span className={mono}>{meta.page} / {meta.totalPage}</span>
                  <Button variant="secondary" size="sm" disabled={meta.page >= meta.totalPage} onClick={() => setParams({ page: meta.page + 1 })}>Next</Button>
                </div>
              ) : (
                <span>All {formatNumber(meta.total)} doctors shown</span>
              )}
            </div>
          </>
        ) : (
          <div className={panel}>{noResults}</div>
        )}
      </div>

      {editing && <DoctorForm open onOpenChange={(o) => !o && setEditing(null)} doctor={editing} hospitals={filterOptions.hospitals} />}
      {deleteId && <DeleteDoctorDialog key={deleteId} doctorId={deleteId} name={doctors.find((d) => d._id === deleteId)?.name} preview={deletePreview} onClose={closeDelete} />}
    </>
  );
}

export function AddDoctorButton({ hospitals }: { hospitals: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden="true" />
        <span className="hidden md:inline">Add doctor</span>
        <span className="md:hidden">Add</span>
      </Button>
      {open && <DoctorForm open onOpenChange={setOpen} hospitals={hospitals} />}
    </>
  );
}
