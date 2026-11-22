import { isInServiceArea, normalizePlz, OUT_OF_AREA_MESSAGE } from "../../config/service-area";
import { calcAuftrag } from "../booking/mapping";
import { defaultState } from "../booking/state";
import type { BookingState } from "../booking/types";
import {
  validateAddress,
  validateBereich,
  validateHecke,
  validateLaub,
  validateRasen,
} from "../booking/validation";
import { isDaySelectable, bookedMinutesByDate, roundMinutes } from "./capacity";
import { berlinToday, bookingWindow, isIsoDate } from "./dates";
import { buildOrderRecords } from "./mapping";
import { fieldErrorsOf, submitSchema } from "./schema";
import type { BookingRepository } from "./types";

export type SubmitErrorCode = "invalid" | "out_of_area" | "date_unavailable" | "no_database" | "error";

export type SubmitResult =
  | { ok: true; orderId: string }
  | { ok: false; code: SubmitErrorCode; message: string; fieldErrors?: Record<string, string> };

const MSG_INVALID = "Bitte prüfen Sie Ihre Angaben.";
const MSG_ITEMS = "Ihre Angaben zu den Leistungen sind unvollständig. Bitte prüfen Sie Ihren Auftrag in der Übersicht.";
const MSG_DATE_PAST = "Dieser Tag kann nicht gewählt werden. Bitte wählen Sie einen anderen Tag.";
const MSG_DATE_FULL = "Dieser Tag ist leider nicht mehr frei. Bitte wählen Sie einen anderen Tag.";
const MSG_ERROR = "Ihr Auftrag konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.";

function fail(code: SubmitErrorCode, message: string, fieldErrors?: Record<string, string>): SubmitResult {
  return { ok: false, code, message, ...(fieldErrors ? { fieldErrors } : {}) };
}

/** Alle Leistungen vollständig? (Fotos prüft der Server in Version 1 nicht, der Upload folgt in Paket 6.) */
function itemsComplete(state: BookingState): boolean {
  const ok = (errors: object) => Object.keys(errors).length === 0;
  return (
    state.hecken.every((h) => ok(validateHecke(h, null))) &&
    (state.rasen === null || ok(validateRasen(state.rasen, null))) &&
    (state.laub === null || ok(validateLaub(state.laub, null))) &&
    state.unkraut.every((b) => ok(validateBereich(b, null)))
  );
}

/**
 * Absenden der Buchung (FK 4.1 Schritte 7 bis 11). Prüft alles erneut, berechnet Preis und Dauer
 * neu, prüft die Kapazität des Tages und legt Auftrag und Positionen an.
 */
export async function submitBooking(
  repo: BookingRepository,
  raw: unknown,
  now: Date = new Date(),
): Promise<SubmitResult> {
  const parsed = submitSchema.safeParse(raw);
  if (!parsed.success) {
    return fail("invalid", MSG_INVALID, fieldErrorsOf(parsed.error));
  }
  const { order, termin, contact } = parsed.data;
  const state = { ...defaultState(), ...order } as BookingState;

  // Adresse und Einzugsgebiet (FK 2).
  const addressErrors = validateAddress(state.address);
  if (Object.keys(addressErrors).length > 0) {
    return fail(
      "invalid",
      MSG_INVALID,
      Object.fromEntries(Object.entries(addressErrors).map(([k, v]) => [`address.${k}`, v as string])),
    );
  }
  if (!isInServiceArea(normalizePlz(state.address.plz))) {
    return fail("out_of_area", OUT_OF_AREA_MESSAGE);
  }

  // Leistungen vollständig, Preis und Dauer neu berechnen.
  if (!itemsComplete(state)) return fail("invalid", MSG_ITEMS);
  const calc = calcAuftrag(state);
  if (!calc.ok) return fail("invalid", calc.message);

  // Termin: im Fenster der nächsten 30 Tage ab morgen.
  const today = berlinToday(now);
  if (!isIsoDate(termin) || !bookingWindow(today).includes(termin)) {
    return fail("date_unavailable", MSG_DATE_PAST);
  }

  const { order: orderRow, items } = buildOrderRecords({ state, result: calc.result, contact, termin, now });

  try {
    // Erste Prüfung der Kapazität; die endgültige und atomare Prüfung macht createOrder.
    const [availability, loads] = await Promise.all([repo.listAvailability(termin, termin), repo.listLoads(termin, termin)]);
    const hours = availability.find((a) => a.date === termin)?.hours;
    const booked = bookedMinutesByDate(loads).get(termin) ?? 0;
    if (!isDaySelectable(hours, booked, roundMinutes(calc.result.totalDurationMinutes))) {
      return fail("date_unavailable", MSG_DATE_FULL);
    }

    const created = await repo.createOrder(orderRow, items);
    if (created.ok) return { ok: true, orderId: created.id };
    if (created.reason === "capacity_exceeded" || created.reason === "no_availability") {
      return fail("date_unavailable", MSG_DATE_FULL);
    }
    return fail("error", MSG_ERROR);
  } catch (error) {
    console.error("Absenden fehlgeschlagen", error instanceof Error ? error.message : "unbekannter Fehler");
    return fail("error", MSG_ERROR);
  }
}
