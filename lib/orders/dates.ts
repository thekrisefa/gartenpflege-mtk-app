/**
 * Datumsrechnung für Termine. Tage sind Texte im Format "JJJJ-MM-TT" ohne Uhrzeit,
 * damit keine Zeitzonen-Fehler entstehen.
 * ANNAHME: Maßgeblich ist die Zeitzone Europe/Berlin (Einzugsgebiet in Hessen).
 */

export const TIME_ZONE = "Europe/Berlin";
/** FK 5: Kalender der nächsten 30 Tage, beginnend morgen. */
export const CALENDAR_DAYS = 30;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Prüft Format und dass der Tag wirklich existiert (nicht z. B. 2026-02-30). */
export function isIsoDate(value: string): boolean {
  const m = ISO_DATE.exec(value);
  if (!m) return false;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return date.toISOString().slice(0, 10) === value;
}

/** Heutiges Datum in Berlin als "JJJJ-MM-TT". */
export function berlinToday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function addDays(isoDate: string, days: number): string {
  const m = ISO_DATE.exec(isoDate)!;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return date.toISOString().slice(0, 10);
}

/** Die wählbaren Tage: 30 Tage ab morgen. */
export function bookingWindow(today: string): string[] {
  return Array.from({ length: CALENDAR_DAYS }, (_, i) => addDays(today, i + 1));
}

/** 0 = Montag ... 6 = Sonntag. */
export function weekdayIndex(isoDate: string): number {
  const m = ISO_DATE.exec(isoDate)!;
  const day = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
  return (day + 6) % 7;
}

function format(isoDate: string, options: Intl.DateTimeFormatOptions): string {
  const m = ISO_DATE.exec(isoDate)!;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", ...options }).format(date);
}

/** z. B. "Dienstag, 24. November 2026". */
export function formatDateLong(isoDate: string): string {
  return format(isoDate, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

/** z. B. "24.11.2026". */
export function formatDateShort(isoDate: string): string {
  return format(isoDate, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** z. B. "November 2026". */
export function formatMonth(isoDate: string): string {
  return format(isoDate, { month: "long", year: "numeric" });
}

/** z. B. "22.11.2026, 14:05" in Berlin (für Zeitstempel in der Admin-Ansicht). */
export function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "–";
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
