"use client";

import { Ban, CheckCircle2, ShieldCheck, Trash2, UserCheck, UserMinus, UserX, XCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { confirmReasonSchema } from "@/schemas/confirm";
import { Button } from "../../button";
import { FormTextarea } from "../ReuseForm/Form";
import ReusableModal from "../ReuseableModal";

/* Design: left-aligned, icon inline with the title (no centred icon-in-a-circle). Danger for
   destructive actions, warning for gentle ones like "Remove from doctor". Optional children slot
   (e.g. the delete-doctor patient preview). */

type ConfirmVariant = "danger" | "warning" | "success" | "info";

export type ConfirmIconPreset = "delete" | "block" | "unblock" | "decline" | "accept" | "approve" | "cancel" | "remove";

const ICONS: Record<ConfirmIconPreset, typeof Trash2> = {
  delete: Trash2,
  block: Ban,
  unblock: ShieldCheck,
  decline: XCircle,
  accept: CheckCircle2,
  approve: UserCheck,
  cancel: UserX,
  remove: UserMinus,
};

interface ConfirmModalProps<T> {
  open: boolean;
  onCancel: () => void;
  currentRecord: T | null;
  onConfirm: (record: T, reason?: string) => void | Promise<void>;
  title?: React.ReactNode;
  description?: React.ReactNode;
  confirmText?: React.ReactNode;
  cancelText?: string;
  variant?: ConfirmVariant;
  loading?: boolean;
  loadingText?: string;
  confirmDisabled?: boolean;
  iconPreset?: ConfirmIconPreset;
  icon?: React.ReactNode;
  withReason?: boolean;
  reasonLabel?: string;
  reasonRequired?: boolean;
  size?: "sm" | "md";
  children?: React.ReactNode;
}

function ConfirmModal<T>({
  open,
  onCancel,
  currentRecord,
  onConfirm,
  title = "Are you sure?",
  description = "This can't be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  loading = false,
  loadingText = "Working…",
  confirmDisabled = false,
  iconPreset,
  icon,
  withReason = false,
  reasonLabel = "Reason",
  reasonRequired = true,
  size = "sm",
  children,
}: ConfirmModalProps<T>) {
  const tone = variant === "danger" ? "danger" : "warn";
  const Icon = ICONS[iconPreset ?? (variant === "danger" ? "delete" : "remove")];
  const resolvedIcon = icon ?? <Icon size={20} className={`mt-0.5 size-5 flex-none ${tone === "danger" ? "text-error-color" : "text-warning-color"}`} aria-hidden="true" />;

  const schema = useMemo(() => confirmReasonSchema(reasonLabel, reasonRequired), [reasonLabel, reasonRequired]);
  const { control, handleSubmit, reset } = useForm({ resolver: zodResolver(schema), defaultValues: { reason: "" } });

  const handleCancel = () => {
    if (loading) return;
    reset();
    onCancel();
  };

  const onFormSubmit = (values: { reason?: string }) => {
    onConfirm(currentRecord as T, values.reason);
    reset();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && handleCancel()}
      title={title}
      description={description}
      icon={resolvedIcon}
      showCloseButton={false}
      locked={loading}
      role="alertdialog"
      size={size}
      footer={
        <>
          <Button variant="secondary" onClick={handleCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={tone}
            type={withReason ? "submit" : "button"}
            form={withReason ? "confirm-reason-form" : undefined}
            onClick={withReason ? undefined : () => onConfirm(currentRecord as T)}
            disabled={confirmDisabled}
            loading={loading}
            loadingText={loadingText}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      {children}
      {withReason && (
        <form id="confirm-reason-form" onSubmit={handleSubmit(onFormSubmit)} className="mt-4">
          <FormTextarea control={control} name="reason" label={reasonLabel} />
        </form>
      )}
      {!children && !withReason && <div className="-mt-5" />}
    </ReusableModal>
  );
}

export default ConfirmModal;
