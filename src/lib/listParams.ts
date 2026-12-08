import type { z } from "zod";

export type RawSearchParams = Record<string, string | string[] | undefined>;

/**
 * Parses a page's searchParams with the feature's Zod schema. Schemas use `.catch()` per field, so a
 * bad value in the URL falls back to its default instead of breaking the page.
 */
export const parseListParams = <S extends z.ZodType>(schema: S, searchParams: RawSearchParams): z.infer<S> => {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    const v = Array.isArray(value) ? value[0] : value;
    if (v !== undefined && v !== "") flat[key] = v;
  }
  return schema.parse(flat);
};
