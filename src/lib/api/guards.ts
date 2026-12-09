import "server-only";
import { notFound, redirect } from "next/navigation";
import type { IApiResponse } from "@/types";

/** For Server Component reads: a 401 sends the user to /login (proxy clears the cookie on ?expired=1). */
export const readOrRedirect = <T,>(res: IApiResponse<T>, opts: { notFoundOn404?: boolean } = {}): IApiResponse<T> => {
  if (res.status === 401) redirect("/login?expired=1");
  if (opts.notFoundOn404 && (res.status === 404 || res.status === 400)) notFound();
  return res;
};

/**
 * For page data that must come from the API: any failure that is not a 401 (or a 404 with notFoundOn404) throws,
 * so the route's error page shows. The page never falls back to empty or made-up data.
 */
export const readOrThrow = <T,>(res: IApiResponse<T>, opts: { notFoundOn404?: boolean } = {}): IApiResponse<T> & { data: T } => {
  readOrRedirect(res, opts);
  if (!res.success || res.data == null) throw new Error(res.message || "The server didn't answer.");
  return res as IApiResponse<T> & { data: T };
};

/** For server actions: same 401 rule, otherwise hand the envelope back to tryCatchWrapper. */
export const actionResult = <T,>(res: IApiResponse<T>) => {
  if (res.status === 401) redirect("/login?expired=1");
  return { success: res.success, status: res.status, message: res.message, data: res.data, errorSources: res.errorSources };
};
