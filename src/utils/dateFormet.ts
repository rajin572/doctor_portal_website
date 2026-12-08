import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

type DateInput = string | Date | undefined | null;

/** Product date format: 03 Dec 2026 (always in Geist with tabular figures). Dates are calendar dates, read in UTC. */
export const formatDate = (date: DateInput): string => (date ? dayjs.utc(date).format("DD MMM YYYY") : "");

/** Short form for charts and cards: 03 Dec */
export const formatShort = (date: DateInput): string => (date ? dayjs.utc(date).format("DD MMM") : "");

/** Top bar date: Tuesday, 08 Dec 2026 */
export const formatToday = (date: Date = new Date()): string => dayjs(date).format("dddd, DD MMM YYYY");

export const formatDateTime = (date: DateInput): string => (date ? dayjs(date).format("DD MMM YYYY, HH:mm") : "");

export const formetTime = (date: DateInput): string => (date ? dayjs(date).format("HH:mm") : "");

/** yyyy-mm-dd for inputs and API query strings. */
export const toIsoDate = (date: Date): string => dayjs(date).format("YYYY-MM-DD");

export const ageFromDob = (dob: DateInput): number => (dob ? dayjs().diff(dayjs.utc(dob), "year") : 0);

export const formatNumber = (n: number): string => n.toLocaleString("en-US");

export const formatPct = (n: number): string => `${Math.abs(n).toFixed(1)}%`;
