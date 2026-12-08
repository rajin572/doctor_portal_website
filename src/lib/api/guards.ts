import "server-only";
import { notFound, redirect } from "next/navigation";
import type { IApiResponse } from "@/types";

/** For Server Component reads: a 401 sends the user to /login (proxy clears the cookie on ?expired=1). */
export const readOrRedirect = <T,>(res: IApiResponse<T>, opts: { notFoundOn404?: boolean } = {}): IApiResponse<T> => {
  if (res.status === 401) redirect("/login?expired=1");
  if (opts.notFoundOn404 && (res.status === 404 || res.status === 400)) notFound();
  return res;
};

/** For server actions: same 401 rule, otherwise hand the envelope back to tryCatchWrapper. */
export const actionResult = <T,>(res: IApiResponse<T>) => {
  if (res.status === 401) redirect("/login?expired=1");
  return { success: res.success, status: res.status, message: res.message, data: res.data, errorSources: res.errorSources };
};
