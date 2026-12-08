import "server-only";
import { cookies } from "next/headers";
import { AUTH_COOKIE } from "./authCookie";
import { getApiBaseUrl, isMockApi } from "@/helpers/config/envConfig";
import type { IApiResponse } from "@/types";

type Query = Record<string, string | number | boolean | null | undefined>;

export interface FetchOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: Query;
  body?: unknown;
  tags?: string[];
  headers?: Record<string, string>;
  /** Send this token instead of the cookie (login has none yet). */
  token?: string | null;
}

export const buildQuery = (query?: Query): string => {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

const networkError = <T,>(): IApiResponse<T> => ({
  success: false,
  status: 503,
  message: "The server didn't respond. Nothing was changed.",
  data: null as T,
});

/**
 * Server-side fetch to the Express API. Reads the token from the httpOnly cookie and sends it as
 * `Authorization`. Never throws for API errors: returns the envelope with `status`, so callers and
 * tryCatchWrapper can show the API message.
 */
export const fetchWithAuth = async <T,>(path: string, options: FetchOptions = {}): Promise<IApiResponse<T>> => {
  const { method = "GET", query, body, tags, headers = {} } = options;
  const token = options.token !== undefined ? options.token : (await cookies()).get(AUTH_COOKIE)?.value;

  if (isMockApi()) {
    const { handleMockRequest } = await import("./mock-api/router");
    return handleMockRequest<T>({ method, path, query: query ?? {}, body, token: token ?? null });
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}${buildQuery(query)}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: token } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      next: tags ? { tags } : undefined,
    });
    const json = (await response.json().catch(() => null)) as IApiResponse<T> | null;
    if (!json) return { ...networkError<T>(), status: response.status };
    return { ...json, status: response.status };
  } catch {
    return networkError<T>();
  }
};
