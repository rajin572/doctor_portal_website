import { toast } from "sonner";

interface TryCatchWrapperOptions {
  body?: unknown;
  params?: unknown;
}

interface TryCatchConfig {
  showToast?: boolean;
  setLoading?: (loading: boolean) => void;
  setError?: (error: string | null) => void;
  toastLoadingMessage?: string;
  toastSuccessMessage?: string;
  toastSuccessDescription?: string;
  toastErrorMessage?: string;
  /** Follow-up link on the success toast, e.g. "View unassigned". */
  toastAction?: { label: string; onClick: () => void };
}

type Result = { success: boolean; message?: string; status?: number; [key: string]: unknown };

/**
 * Runs a server action / mutation and drives the toast: loading → success (5s) or error (8s), in place.
 * Never throws; returns the action's result or `{ success: false, message }`.
 */
const tryCatchWrapper = async <Req extends TryCatchWrapperOptions, R extends Result>(
  asyncFunction: (req: Req) => Promise<R>,
  reqData: Req = {} as Req,
  config: TryCatchConfig = {}
): Promise<R | (Result & { success: false })> => {
  const {
    showToast = true,
    setLoading,
    setError,
    toastLoadingMessage = "Saving…",
    toastSuccessMessage,
    toastSuccessDescription,
    toastErrorMessage = "Something didn't go through. Nothing was changed.",
    toastAction,
  } = config;

  setLoading?.(true);
  const toastId = showToast ? toast.loading(toastLoadingMessage, { duration: Infinity }) : undefined;

  try {
    const res = await asyncFunction(reqData);

    if (!res?.success) {
      const message = res?.message || toastErrorMessage;
      setError?.(message);
      if (showToast) toast.error(message, { id: toastId, duration: 8000 });
      setLoading?.(false);
      return res ?? { success: false, message };
    }

    if (showToast) {
      toast.success(toastSuccessMessage ?? res.message ?? "Saved", {
        id: toastId,
        duration: 5000,
        description: toastSuccessDescription,
        action: toastAction ? { label: toastAction.label, onClick: toastAction.onClick } : undefined,
      });
    }
    setLoading?.(false);
    setError?.(null);
    return res;
  } catch (error) {
    const message = error instanceof Error && error.message ? error.message : toastErrorMessage;
    setError?.(message);
    if (showToast) toast.error(toastErrorMessage, { id: toastId, duration: 8000, description: "The server didn't respond." });
    setLoading?.(false);
    return { success: false, message };
  }
};

export default tryCatchWrapper;
