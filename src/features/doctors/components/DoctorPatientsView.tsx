"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableTable, { ROW_CRIT, ROW_FLASH } from "@/components/ui/CustomUi/ReuseableTable";
import ReuseSearchInput from "@/components/ui/CustomUi/ReuseForm/ReuseSearchInput";
import ReuseFilterSelect, { type FilterOption } from "@/components/ui/CustomUi/ReuseForm/ReuseFilterSelect";
import { DateFilter } from "@/components/ui/CustomUi/ReuseForm/ReuseDatePicker";
import ConfirmModal from "@/components/ui/CustomUi/Modal/ConfirmModal";
import ListToolbar from "@/components/shared/ListToolbar";
import PendingBar from "@/components/shared/PendingBar";
import EmptyState from "@/components/shared/EmptyState";
import FilterChips, { type Chip } from "@/components/shared/FilterChips";
import { useListNavigation } from "@/hooks/useListNavigation";
import { useFlash } from "@/hooks/useFlash";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { CONDITIONS, CONDITION_META } from "@/constants/patient";
import { formatDate, formatNumber } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { patientColumns } from "@/features/patients/components/columns";
import { PatientCard } from "@/features/patients/components/PatientCard";
import PatientForm from "@/features/patients/components/PatientForm";
import PatientDetails from "@/features/patients/components/PatientDetails";
import { PATIENT_LIST_DEFAULTS, patientListParamsSchema } from "@/features/patients/schema";
import { removePatientFromDoctor } from "../actions/doctor.actions";
import { cn } from "@/lib/utils";
import { mcards, mono, mpager, panel, tbSep } from "@/styles/ui";
import type { IDoctorDetail, IMeta, IPatient } from "@/types";

const CONDITION_OPTIONS: FilterOption[] = CONDITIONS.map((c) => ({ value: c, label: CONDITION_META[c].label }));

/** Patients under one doctor: same columns as Patients minus Doctor; the row action is "Remove from doctor" (unassign). */
export default function DoctorPatientsView({ doctor, patients, meta, unassignedCount }: { doctor: IDoctorDetail; patients: IPatient[]; meta: IMeta; unassignedCount: number }) {
  const router = useRouter();
  const { params, setParams, resetFilters, isPending } = useListNavigation(PATIENT_LIST_DEFAULTS, patientListParamsSchema);
  const flashId = useFlash();
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState<IPatient | null>(null);
  const [toRemove, setToRemove] = useState<IPatient | null>(null);
  const [removing, setRemoving] = useState(false);
  const name = doctorName(doctor.name);

  const onRemove = useCallback((p: IPatient) => setToRemove(p), []);
  const columns = useMemo(() => patientColumns({ withDoctor: false, onView: setViewing, onRemove, removeLabel: name }), [onRemove, name]);

  const chips: Chip[] = [
    ...(params.searchTerm ? [{ key: "searchTerm", label: `“${params.searchTerm}”` }] : []),
    ...(params.condition ? [{ key: "condition", label: CONDITION_META[params.condition].label }] : []),
    ...(params.from ? [{ key: "from", label: `Admitted from ${formatDate(params.from)}` }] : []),
    ...(params.to ? [{ key: "to", label: `Admitted to ${formatDate(params.to)}` }] : []),
  ];

  const confirmRemove = async (p: IPatient) => {
    setRemoving(true);
    const res = await tryCatchWrapper(
      removePatientFromDoctor,
      { params: { id: doctor._id, patientId: p._id } },
      {
        toastLoadingMessage: `Removing ${p.name}…`,
        toastSuccessMessage: `${p.name} is now unassigned`,
        toastSuccessDescription: "Their record is kept.",
        toastAction: { label: "View unassigned", onClick: () => router.push("/patients?doctor=unassigned") },
      }
    );
    setRemoving(false);
    if (res.success) setToRemove(null);
  };

  const header = (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="m-0 font-display text-[24px] font-semibold tracking-[-0.02em]">Patients</h2>
        <p className="mt-0.5 mb-0 text-[13px] text-lighter-color">{doctor.patientCount ? <><span className={mono}>{doctor.patientCount}</span> patients under {name}</> : "None yet"}</p>
      </div>
      <Button size="sm" onClick={() => setAdding(true)}><Plus size={14} aria-hidden="true" />Add patient</Button>
    </div>
  );

  const addForm = adding && <PatientForm open onOpenChange={setAdding} mode="create" lockedDoctor={doctor} />;

  if (!doctor.patientCount) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {header}
        <div className={panel}>
          <EmptyState
            title={`${name} has no patients yet`}
            line={`Admit a patient under this doctor, or assign one of the ${formatNumber(unassignedCount)} unassigned patients from Patients.`}
            action={
              <div className="flex gap-2">
                <Button onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" />Add patient</Button>
                <Button variant="secondary" onClick={() => router.push("/patients?doctor=unassigned")}>View unassigned</Button>
              </div>
            }
          />
        </div>
        {addForm}
      </div>
    );
  }

  const search = <ReuseSearchInput placeholder="Search name, phone or diagnosis" defaultValue={params.searchTerm} setSearch={(v) => setParams({ searchTerm: v })} width={300} />;
  const filters = (
    <>
      <ReuseFilterSelect label="Condition" value={params.condition} options={CONDITION_OPTIONS} onChange={(v) => setParams({ condition: v })} />
      <span className={cn(tbSep, "hidden md:block")} />
      <DateFilter label="Admitted from" value={params.from} onChange={(v) => setParams({ from: v })} />
      <DateFilter label="Admitted to" value={params.to} min={params.from} onChange={(v) => setParams({ to: v })} />
    </>
  );
  const noResults = (
    <EmptyState
      title="No patients match these filters"
      line={`None of ${name}'s patients match this combination.`}
      extra={<FilterChips chips={chips} label={false} />}
      action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>}
    />
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      {header}
      <PendingBar pending={isPending} />
      <ListToolbar search={search} filters={filters} chips={chips.filter((c) => c.key !== "searchTerm")} onRemoveChip={(k) => setParams({ [k]: undefined })} onClear={resetFilters} />
      <div className="hidden md:block">
        <ReusableTable
          data={patients}
          columns={columns}
          getRowKey={(p) => p._id}
          rowClassName={(p) => cn(p.condition === "critical" && ROW_CRIT, p._id === flashId && ROW_FLASH)}
          onRowClick={setViewing}
          rowLabel={(p) => `View ${p.name}`}
          pending={isPending}
          emptyState={noResults}
          caption={`Patients under ${name}`}
          pagination
          currentPage={meta.page}
          limit={meta.limit}
          total={meta.total}
          setCurrentPage={(page) => setParams({ page })}
          onLimitChange={(limit) => setParams({ limit })}
        />
      </div>
      <div className="md:hidden">
        {patients.length ? (
          <>
            <div className={cn(mcards, "[&[aria-busy=true]>article]:opacity-55")} aria-busy={isPending || undefined}>
              {patients.map((p) => <PatientCard key={p._id} p={p} noDoctor flash={p._id === flashId} onView={setViewing} onRemove={onRemove} />)}
            </div>
            <div className={cn(mpager, "[&_[data-slot=button]:not([data-small])]:h-11")}>
              {meta.total > patients.length && meta.limit < 50 ? (
                <>
                  <Button variant="secondary" block onClick={() => setParams({ limit: Math.min(50, meta.limit + 10), page: undefined })} loading={isPending} loadingText="Loading…">Show {Math.min(10, meta.total - patients.length)} more</Button>
                  <span><span className={mono}>{patients.length}</span> of <span className={mono}>{formatNumber(meta.total)}</span> patients</span>
                </>
              ) : (
                <span>All {formatNumber(meta.total)} patients shown</span>
              )}
            </div>
          </>
        ) : (
          <div className={panel}>{noResults}</div>
        )}
      </div>
      {addForm}
      {viewing && <PatientDetails patient={viewing} onClose={() => setViewing(null)} />}
      <ConfirmModal<IPatient>
        open={!!toRemove}
        currentRecord={toRemove}
        onCancel={() => setToRemove(null)}
        onConfirm={confirmRemove}
        title={toRemove ? `Remove ${toRemove.name} from ${name}?` : ""}
        description={toRemove ? `${toRemove.name} stays in the system as Unassigned, with all their details. You can assign them to another doctor from Patients.` : ""}
        confirmText="Remove from doctor"
        loading={removing}
        loadingText="Removing…"
        variant="warning"
        iconPreset="remove"
      />
    </div>
  );
}
