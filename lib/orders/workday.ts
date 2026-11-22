import { parseDecimal } from "../booking/parse";
import { isIsoDate } from "./dates";

export const MAX_WORKDAY_HOURS = 24;

export type WorkdayParse =
  | { ok: true; date: string; hours: number }
  | { ok: false; field: "date" | "hours"; message: string };

/** Prüft die Eingabe für einen Arbeitstag (Admin): gültiges Datum, Stunden größer 0 und höchstens 24. */
export function parseWorkdayInput(dateText: string, hoursText: string): WorkdayParse {
  const date = dateText.trim();
  if (!isIsoDate(date)) return { ok: false, field: "date", message: "Bitte wähle ein gültiges Datum." };
  const hours = parseDecimal(hoursText);
  if (hours === null || hours <= 0 || hours > MAX_WORKDAY_HOURS) {
    return { ok: false, field: "hours", message: `Bitte gib Stunden zwischen 0 und ${MAX_WORKDAY_HOURS} ein (z. B. 7,5).` };
  }
  // ANNAHME: Stunden werden auf zwei Nachkommastellen gerundet (so speichert sie die Datenbank).
  return { ok: true, date, hours: Math.round(hours * 100) / 100 };
}
