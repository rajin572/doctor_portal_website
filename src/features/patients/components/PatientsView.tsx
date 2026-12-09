"use client";

import { useCallback, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReusableTable, { ROW_CRIT, ROW_FLASH, ROW_SEL } from "@/components/ui/CustomUi/ReuseableTable";
import ReuseSearchInput from "@/components/ui/CustomUi/ReuseForm/ReuseSearchInput";
import ReuseFilterSelect, { type FilterOption } from "@/components/ui/CustomUi/ReuseForm/ReuseFilterSelect";
import { DateFilter } from "@/components/ui/CustomUi/ReuseForm/ReuseDatePicker";
import ConfirmModal from "@/components/ui/CustomUi/Modal/ConfirmModal";
import { ConditionTag, UnassignedTag } from "@/components/ui/CustomUi/ReuseTag";
import ReusableTabs from "@/components/ui/CustomUi/ReusableTabs";
import ListToolbar from "@/components/shared/ListToolbar";
import PendingBar from "@/components/shared/PendingBar";
import EmptyState from "@/components/shared/EmptyState";
import FilterChips, { type Chip } from "@/components/shared/FilterChips";
import { useListNavigation } from "@/hooks/useListNavigation";
import { useFlash } from "@/hooks/useFlash";
import tryCatchWrapper from "@/utils/tryCatchWrapper";
import { CONDITIONS, CONDITION_META, GENDERS, GENDER_META } from "@/constants/patient";
import { formatDate, formatNumber } from "@/utils/dateFormet";
import { doctorName } from "@/utils/getAvatar";
import { searchDoctors } from "@/features/doctors/actions/doctor.actions";
import { patientColumns } from "./columns";
import { PatientCard } from "./PatientCard";
import PatientForm, { type PatientFormMode } from "./PatientForm";
import PatientDetails from "./PatientDetails";
import { deletePatient } from "../actions/patient.actions";
import { PATIENT_LIST_DEFAULTS, patientListParamsSchema } from "../schema";
import { cn } from "@/lib/utils";
import { field, fieldLabel, form2, mcards, mono, mpager, panel, tbSep, tgl, tglCrit } from "@/styles/ui";
import type { IDoctorListItem, IMeta, IPatient } from "@/types";

const CONDITION_OPTIONS: FilterOption[] = CONDITIONS.map((c) => ({ value: c, label: CONDITION_META[c].label }));
const GENDER_OPTIONS: FilterOption[] = GENDERS.map((g) => ({ value: g, label: GENDER_META[g].label }));

interface PatientsViewProps {
  patients: IPatient[];
  meta: IMeta;
  doctorLabel?: string;
  unassignedCount: number;
}

/** Patients list: toolbar + table (cards on phones), edit/assign sheet, add modal, delete confirm. */
export default function PatientsView({ patients, meta, doctorLabel, unassignedCount }: PatientsViewProps) {
  const { params, setParams, resetFilters, isPending } = useListNavigation(PATIENT_LIST_DEFAULTS, patientListParamsSchema);
  const flashId = useFlash();
  const [form, setForm] = useState<{ mode: PatientFormMode; patient: IPatient | null } | null>(null);
  const [viewing, setViewing] = useState<IPatient | null>(null);
  const [toDelete, setToDelete] = useState<IPatient | null>(null);
  const [deleting, setDeleting] = useState(false);
  // Names seen in the doctor search, so the chip shows the picked doctor before the server answers.
  const [seenDoctors, setSeenDoctors] = useState<Record<string, string>>({});
  const selectedDoctor = params.doctor && params.doctor !== "unassigned" ? seenDoctors[params.doctor] ?? doctorLabel : undefined;

  const doctorSearch = useMemo(
    () => ({
      onSearch: async (q: string) => {
        const res = await searchDoctors(q);
        if (!res.success) return [];
        const found = res.data as IDoctorListItem[];
        setSeenDoctors((prev) => ({ ...prev, ...Object.fromEntries(found.map((d) => [d._id, d.name])) }));
        return found.map((d) => ({ value: d._id, label: doctorName(d.name), text: doctorName(d.name), hint: d.specialization }));
      },
      pinned: [{ value: "unassigned", text: "Unassigned", label: <span className="inline-flex items-center gap-2"><UnassignedTag /><span className="text-[12.5px] text-lighter-color">{formatNumber(unassignedCount)} patients</span></span> }],
      footer: (count: number, q: string) => (q ? `${count} ${count === 1 ? "match" : "matches"}. Unassigned is always listed first.` : "Type a name or a specialization"),
      placeholder: "Search doctors",
    }),
    [unassignedCount]
  );

  const chips: Chip[] = [
    ...(params.searchTerm ? [{ key: "searchTerm", label: `“${params.searchTerm}”` }] : []),
    ...(params.condition ? [{ key: "condition", label: CONDITION_META[params.condition].label }] : []),
    ...(params.doctor ? [{ key: "doctor", label: params.doctor === "unassigned" ? "Unassigned" : doctorName(selectedDoctor ?? "Selected doctor") }] : []),
    ...(params.gender ? [{ key: "gender", label: GENDER_META[params.gender].label }] : []),
    ...(params.from ? [{ key: "from", label: `Admitted from ${formatDate(params.from)}` }] : []),
    ...(params.to ? [{ key: "to", label: `Admitted to ${formatDate(params.to)}` }] : []),
  ];
  const filterChips = chips.filter((c) => c.key !== "searchTerm");

  const onEdit = useCallback((p: IPatient) => setForm({ mode: "edit", patient: p }), []);
  const onAssign = useCallback((p: IPatient) => setForm({ mode: "assign", patient: p }), []);
  const columns = useMemo(() => patientColumns({ withDoctor: true, onView: setViewing, onEdit, onAssign, onDelete: setToDelete }), [onEdit, onAssign]);

  const confirmDelete = async (p: IPatient) => {
    setDeleting(true);
    const res = await tryCatchWrapper(deletePatient, { params: { id: p._id, doctorId: p.doctor?._id ?? null } }, { toastLoadingMessage: `Deleting ${p.name}…`, toastSuccessMessage: `${p.name} deleted` });
    setDeleting(false);
    if (res.success) setToDelete(null);
  };

  const search = (
    <ReuseSearchInput placeholder="Search name, phone, email or diagnosis" defaultValue={params.searchTerm} setSearch={(v) => setParams({ searchTerm: v })} width={320} />
  );
  const filters = (
    <>
      <ReuseFilterSelect label="Condition" value={params.condition} options={CONDITION_OPTIONS} onChange={(v) => setParams({ condition: v })} />
      <ReuseFilterSelect label="Doctor" value={params.doctor} valueLabel={params.doctor === "unassigned" ? "Unassigned" : selectedDoctor ? doctorName(selectedDoctor) : undefined} onChange={(v) => setParams({ doctor: v })} searchable={doctorSearch} width={300} />
      <ReuseFilterSelect label="Gender" value={params.gender} options={GENDER_OPTIONS} onChange={(v) => setParams({ gender: v })} />
      <span className={cn(tbSep, "hidden md:block")} />
      <DateFilter label="From" value={params.from} onChange={(v) => setParams({ from: v })} />
      <DateFilter label="To" value={params.to} min={params.from} onChange={(v) => setParams({ to: v })} />
    </>
  );

  const mobileFilters = (
    <>
      <div className={field}>
        <span className={fieldLabel}>Condition</span>
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => (
            <button key={c} type="button" className={c === "critical" ? cn(tgl, tglCrit) : tgl} aria-pressed={params.condition === c} onClick={() => setParams({ condition: params.condition === c ? undefined : c })}>
              <ConditionTag condition={c} />
            </button>
          ))}
        </div>
      </div>
      <div className={field}>
        <span className={fieldLabel}>Doctor</span>
        <ReuseFilterSelect label="Doctor" value={params.doctor} valueLabel={params.doctor === "unassigned" ? "Unassigned" : selectedDoctor ? doctorName(selectedDoctor) : undefined} onChange={(v) => setParams({ doctor: v })} searchable={doctorSearch} width={340} />
      </div>
      <div className={field}>
        <span className={fieldLabel}>Gender</span>
        <ReusableTabs className="w-full [&>button]:flex-1 [&>button]:h-[38px]" ariaLabel="Gender" activeTab={params.gender ?? "any"} tabs={[{ value: "any", label: "Any" }, ...GENDERS.map((g) => ({ value: g, label: GENDER_META[g].label }))]} onChange={(v) => setParams({ gender: v === "any" ? undefined : v })} />
      </div>
      <div className={form2}>
        <div className={field}><span className={fieldLabel}>Admitted from</span><DateFilter label="Any" value={params.from} onChange={(v) => setParams({ from: v })} /></div>
        <div className={field}><span className={fieldLabel}>Admitted to</span><DateFilter label="Today" value={params.to} min={params.from} onChange={(v) => setParams({ to: v })} /></div>
      </div>
    </>
  );

  const hasFilters = chips.length > 0;
  const empty = hasFilters ? (
    <EmptyState
      title="No patients match these filters"
      line={params.searchTerm ? <>Nothing matches <b>“{params.searchTerm}”</b> with these filters. Check the spelling or remove a filter.</> : "No patients match this combination. Remove a filter to see more."}
      extra={<FilterChips chips={chips} label={false} />}
      action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>}
    />
  ) : (
    <EmptyState title="No patients yet" line="Admit the first patient under a doctor to start tracking care." action={<Button onClick={() => setForm({ mode: "create", patient: null })}><Plus size={16} aria-hidden="true" />Add patient</Button>} />
  );

  return (
    <>
      <PendingBar pending={isPending} />
      <ListToolbar search={search} filters={filters} mobileFilters={mobileFilters} chips={filterChips} onRemoveChip={(k) => setParams({ [k]: undefined })} onClear={resetFilters} />

      <div className="hidden md:block">
        <ReusableTable
          data={patients}
          columns={columns}
          getRowKey={(p) => p._id}
          rowClassName={(p) => cn(p.condition === "critical" && ROW_CRIT, p._id === flashId && ROW_FLASH, form?.patient?._id === p._id && ROW_SEL)}
          onRowClick={setViewing}
          rowLabel={(p) => `View ${p.name}`}
          pending={isPending}
          emptyState={empty}
          caption="Patients"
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
              {patients.map((p) => (
                <PatientCard key={p._id} p={p} flash={p._id === flashId} onView={setViewing} onEdit={onEdit} onAssign={onAssign} onDelete={setToDelete} />
              ))}
            </div>
            <div className={cn(mpager, "[&_[data-slot=button]:not([data-small])]:h-11")}>
              {meta.total > patients.length && meta.limit < 50 ? (
                <>
                  <Button variant="secondary" block onClick={() => setParams({ limit: Math.min(50, meta.limit + 10), page: undefined })} loading={isPending} loadingText="Loading…">
                    Show {Math.min(10, meta.total - patients.length)} more
                  </Button>
                  <span><span className={mono}>{patients.length}</span> of <span className={mono}>{formatNumber(meta.total)}</span> patients</span>
                </>
              ) : meta.total > patients.length ? (
                <div className="flex w-full items-center justify-between">
                  <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => setParams({ page: meta.page - 1 })}>Previous</Button>
                  <span className={mono}>{meta.page} / {meta.totalPage}</span>
                  <Button variant="secondary" size="sm" disabled={meta.page >= meta.totalPage} onClick={() => setParams({ page: meta.page + 1 })}>Next</Button>
                </div>
              ) : (
                <span>All {formatNumber(meta.total)} patients shown</span>
              )}
            </div>
          </>
        ) : (
          <div className={panel}>{empty}</div>
        )}
      </div>

      {viewing && (
        <PatientDetails
          patient={viewing}
          onClose={() => setViewing(null)}
          onEdit={(p) => { setViewing(null); onEdit(p); }}
          onAssign={(p) => { setViewing(null); onAssign(p); }}
        />
      )}

      {form && (
        <PatientForm
          open
          onOpenChange={(o) => {
            if (!o) setForm(null);
          }}
          mode={form.mode}
          patient={form.patient}
        />
      )}

      <ConfirmModal<IPatient>
        open={!!toDelete}
        currentRecord={toDelete}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title={toDelete ? `Delete ${toDelete.name} permanently?` : ""}
        description={toDelete ? `This removes the patient record and can't be undone. To take ${toDelete.name} off a doctor's list instead, use "Remove from doctor" on the doctor's page.` : ""}
        confirmText="Delete patient"
        loading={deleting}
        loadingText="Deleting…"
        variant="danger"
        iconPreset="delete"
      />

    </>
  );
}

export function AddPatientButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden="true" />
        <span className="hidden md:inline">Add patient</span>
        <span className="md:hidden">Add</span>
      </Button>
      {open && <PatientForm open onOpenChange={setOpen} mode="create" />}
    </>
  );
}
