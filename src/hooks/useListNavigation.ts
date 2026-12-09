"use client";

import { useCallback, useMemo, useOptimistic, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { z } from "zod";
import { parseListParams } from "@/lib/listParams";

type Patch = Record<string, string | number | null | undefined>;

/**
 * URL state for list pages, SSR kept.
 *
 * The URL (and so the server-rendered rows) only changes once the server has re-rendered the page.
 * To make controls feel instant, the query string is held in `useOptimistic`: a click updates the
 * filters, chips and tabs in the same frame, the navigation runs inside a transition, and React falls
 * back to the real URL once it settles. The current rows stay on screen (dimmed through `isPending`)
 * until the new ones arrive, so there is no skeleton flash.
 *
 * Pass the feature's Zod schema to get typed `params` parsed from the optimistic URL.
 * Filter changes reset `page` (pass `{ keepPage: true }` for UI params such as `delete`); defaults are dropped from the URL.
 */
export function useListNavigation<S extends z.ZodType>(defaults: Record<string, string | number> = {}, schema?: S) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useOptimistic(searchParams.toString(), (_current, next: string) => next);

  const shown = useMemo(() => new URLSearchParams(query), [query]);
  const params = useMemo(
    () => (schema ? parseListParams(schema, Object.fromEntries(shown)) : undefined) as z.infer<S>,
    [schema, shown]
  );

  const navigate = useCallback(
    (next: URLSearchParams) => {
      const qs = next.toString();
      startTransition(() => {
        setQuery(qs);
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [pathname, router, setQuery]
  );

  const setParams = useCallback(
    (patch: Patch, opts: { keepPage?: boolean } = {}) => {
      // Build from what is shown, so quick consecutive changes stack instead of overwriting each other.
      const next = new URLSearchParams(shown);
      for (const [key, value] of Object.entries(patch)) {
        const isDefault = defaults[key] !== undefined && String(defaults[key]) === String(value);
        if (value === undefined || value === null || value === "" || isDefault) next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in patch) && !opts.keepPage) next.delete("page");
      navigate(next);
    },
    [defaults, navigate, shown]
  );

  /** Clears search and filters but keeps the page size. */
  const resetFilters = useCallback(() => {
    const next = new URLSearchParams();
    const limit = shown.get("limit");
    if (limit) next.set("limit", limit);
    navigate(next);
  }, [navigate, shown]);

  return { params, searchParams: shown, setParams, resetFilters, isPending };
}
