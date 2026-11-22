import { hoeheToMeters } from "../booking/mapping";
import { parseDecimal } from "../booking/parse";
import type { BookingState, HoehenStufeId } from "../booking/types";
import type { AuftragResult, Leistungsart } from "../pricing/types";
import { roundMinutes } from "./capacity";
import type { NewOrder, NewOrderItem } from "./types";

/**
 * Abbildung des Auftrags auf Datenbankzeilen. Preis und Dauer stammen ausschließlich aus
 * der Neuberechnung mit lib/pricing auf dem Server (result), nie aus Angaben des Browsers.
 */

/** Angaben der Position als JSON (Schlüssel englisch, Werte wie in lib/pricing). */
export function itemDetails(state: BookingState, art: Leistungsart): Record<string, unknown> {
  switch (art) {
    case "heckenschnitt":
      return {
        hecken: state.hecken.map((h) => ({
          label: h.bezeichnung.trim() || null,
          lengthM: parseDecimal(h.laenge),
          heightStep: h.hoehe,
          heightM: hoeheToMeters(h.hoehe as HoehenStufeId),
          parts: h.teile,
          overgrowth: h.verwilderung,
          heavyCut: h.starkerRueckschnitt === "ja",
          access: h.erreichbarkeit,
        })),
      };
    case "rasenmaehen":
      return { areaM2: parseDecimal(state.rasen!.flaeche), condition: state.rasen!.zustand };
    case "laubbeseitigung":
      return { areaM2: parseDecimal(state.laub!.flaeche), amount: state.laub!.menge };
    case "unkrautentfernung":
      return {
        areas: state.unkraut.map((b) => ({
          ground: b.untergrund,
          shape: b.form,
          size: parseDecimal(b.groesse),
          growth: b.bewuchs,
        })),
      };
  }
}

export interface OrderRecordsInput {
  state: BookingState;
  result: AuftragResult;
  contact: { name: string; email: string; telefon: string };
  /** "JJJJ-MM-TT" */
  termin: string;
  now: Date;
}

export function buildOrderRecords({ state, result, contact, termin, now }: OrderRecordsInput): {
  order: NewOrder;
  items: NewOrderItem[];
} {
  const order: NewOrder = {
    contact_name: contact.name.trim(),
    contact_email: contact.email.trim(),
    contact_phone: contact.telefon.trim(),
    street: state.address.strasse.trim(),
    postal_code: state.address.plz.trim(),
    city: state.address.ort.trim(),
    package: state.premium ? "premium" : "basis",
    service_date: termin,
    team_notes: state.infos.trim(),
    premium_surcharge_cents: result.premiumSurchargeCents,
    total_price_cents: result.totalPriceCents,
    total_duration_minutes: roundMinutes(result.totalDurationMinutes),
    consents_accepted_at: now.toISOString(),
  };
  const items: NewOrderItem[] = result.leistungen.map((l, index) => ({
    position: index + 1,
    service: l.leistung,
    details: itemDetails(state, l.leistung),
    price_cents: l.priceCents,
    duration_minutes: roundMinutes(l.durationMinutes),
  }));
  return { order, items };
}
