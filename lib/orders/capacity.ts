import { bookingWindow } from "./dates";
import type { AvailabilityDay, BookingLoad } from "./types";

/**
 * Kapazität (FK 5, TK 5): Ein Tag ist frei, wenn die verfügbaren Stunden minus die bereits
 * gebuchte Dauer mindestens die Dauer des neuen Auftrags ergeben. Als gebucht zählen nur
 * Aufträge mit Status "gebucht".
 */

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Dauern werden mit zwei Nachkommastellen gespeichert; damit wird auch geprüft. */
export function roundMinutes(minutes: number): number {
  return round2(minutes);
}

/** Summe der gebuchten Minuten je Tag. */
export function bookedMinutesByDate(loads: readonly BookingLoad[]): Map<string, number> {
  const booked = new Map<string, number>();
  for (const load of loads) {
    if (load.status !== "gebucht") continue;
    booked.set(load.date, round2((booked.get(load.date) ?? 0) + load.durationMinutes));
  }
  return booked;
}

/** Noch freie Minuten eines Tages; kein Eintrag in availability heißt: 0. */
export function freeMinutes(hours: number | undefined, bookedMinutes: number): number {
  if (hours === undefined) return 0;
  return round2(hours * 60 - bookedMinutes);
}

export function isDaySelectable(hours: number | undefined, bookedMinutes: number, durationMinutes: number): boolean {
  if (hours === undefined) return false;
  return freeMinutes(hours, bookedMinutes) >= roundMinutes(durationMinutes);
}

export interface CalendarDay {
  /** "JJJJ-MM-TT" */
  date: string;
  /** grün (wählbar) oder rot */
  selectable: boolean;
}

/** Die 30 Tage ab morgen mit Kennzeichen, ob sie für die Dauer wählbar sind. */
export function buildCalendar(
  today: string,
  availability: readonly AvailabilityDay[],
  loads: readonly BookingLoad[],
  durationMinutes: number,
): CalendarDay[] {
  const hoursByDate = new Map(availability.map((a) => [a.date, a.hours]));
  const booked = bookedMinutesByDate(loads);
  return bookingWindow(today).map((date) => ({
    date,
    selectable: isDaySelectable(hoursByDate.get(date), booked.get(date) ?? 0, durationMinutes),
  }));
}

/** Gebuchte Stunden je Tag für die Admin-Ansicht. */
export function bookedHoursByDate(loads: readonly BookingLoad[]): Map<string, number> {
  const result = new Map<string, number>();
  for (const [date, minutes] of bookedMinutesByDate(loads)) result.set(date, round2(minutes / 60));
  return result;
}
