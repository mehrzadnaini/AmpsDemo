/** Formats an ISO 8601 timestamp as a short date and time in the phone's time zone, e.g. "20 Dec 2026, 09:30". */
export function formatDateTime(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

/** Formats an ISO 8601 timestamp as a compact date in the phone's time zone, e.g. "20 Dec 26". */
export function formatShortDate(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone }).format(
    new Date(iso),
  );
}
