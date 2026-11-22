import { buildCalendar, type CalendarDay } from "./capacity";
import { addDays, berlinToday, CALENDAR_DAYS } from "./dates";
import type { BookingRepository } from "./types";

export interface CalendarData {
  /** Heute (Berlin) als "JJJJ-MM-TT". */
  today: string;
  days: CalendarDay[];
}

/** Kalender für die Terminwahl (FK 5): die nächsten 30 Tage ab morgen. */
export async function loadCalendar(
  repo: BookingRepository,
  durationMinutes: number,
  now: Date = new Date(),
): Promise<CalendarData> {
  const today = berlinToday(now);
  const from = addDays(today, 1);
  const to = addDays(today, CALENDAR_DAYS);
  const [availability, loads] = await Promise.all([repo.listAvailability(from, to), repo.listLoads(from, to)]);
  return { today, days: buildCalendar(today, availability, loads, durationMinutes) };
}
