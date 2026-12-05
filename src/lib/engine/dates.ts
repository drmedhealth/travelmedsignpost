/**
 * Calendar arithmetic on ISO dates (YYYY-MM-DD) in UTC, so results never shift with the
 * clinician's time zone or daylight saving.
 */

const DAY_MS = 86_400_000;

function toUtc(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return fromUtc(toUtc(iso) + days * DAY_MS);
}

/** Whole days from `a` to `b` (positive when b is later). */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return fromUtc(toUtc(value)) === value;
}

/** Today's date in the user's local calendar, as ISO. */
export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** "Mar 4, 2027": unambiguous for US and international readers alike. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1] ?? ""} ${d ?? 1}, ${y ?? ""}`;
}

/**
 * True if the stay [start, start + days) overlaps any month in `months` (1-12). Used for
 * seasonal rules such as the meningitis-belt dry season (December to June).
 */
export function overlapsMonths(startIso: string, days: number, months: readonly number[]): boolean {
  const set = new Set(months);
  // Checking one date per 7 days plus the last day is enough: every month is longer than a week.
  for (let offset = 0; offset < days; offset += 7) {
    const month = Number(addDays(startIso, offset).slice(5, 7));
    if (set.has(month)) return true;
  }
  return set.has(Number(addDays(startIso, Math.max(0, days - 1)).slice(5, 7)));
}
