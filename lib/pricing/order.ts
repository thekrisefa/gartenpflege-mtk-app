import { prices, type PriceConfig } from "../../config/prices";
import { calculateHeckenschnitt } from "./hecke";
import { calculateLaubbeseitigung } from "./laub";
import { PricingError } from "./errors";
import { formatEuro, formatMinutes, roundHalfUp } from "./money";
import { calculateRasenmaehen } from "./rasen";
import { calculateUnkrautentfernung } from "./unkraut";
import type { AuftragInput, AuftragResult, LeistungResult } from "./types";

const NAMEN: Record<LeistungResult["leistung"], string> = {
  heckenschnitt: "Heckenschnitt",
  rasenmaehen: "Rasenmähen",
  laubbeseitigung: "Laubbeseitigung",
  unkrautentfernung: "Unkrautentfernung",
};

/**
 * Preis und Dauer eines ganzen Auftrags (FK 3.2, 3.3).
 * Gesamtpreis = Summe der Leistungen nach Mindestpreisen, bei Premium plus Aufschlag.
 * Gesamtdauer = Summe der Leistungsdauern.
 */
export function calculateAuftrag(input: AuftragInput, config: PriceConfig = prices): AuftragResult {
  const leistungen: LeistungResult[] = [];
  if (input.hecken && input.hecken.length > 0) leistungen.push(calculateHeckenschnitt(input.hecken, config));
  if (input.rasen) leistungen.push(calculateRasenmaehen(input.rasen, config));
  if (input.laub) leistungen.push(calculateLaubbeseitigung(input.laub, config));
  if (input.unkraut && input.unkraut.length > 0) leistungen.push(calculateUnkrautentfernung(input.unkraut, config));

  if (leistungen.length === 0) {
    throw new PricingError("Bitte wählen Sie mindestens eine Leistung aus.");
  }

  const steps: string[] = leistungen.map(
    (l) => `${NAMEN[l.leistung]}: ${formatEuro(l.priceCents)}, ${formatMinutes(l.durationMinutes)}`,
  );
  const subtotalCents = leistungen.reduce((sum, l) => sum + l.priceCents, 0);
  const totalDurationMinutes = leistungen.reduce((sum, l) => sum + l.durationMinutes, 0);
  steps.push(`Summe der Leistungen: ${formatEuro(subtotalCents)}`);

  let premiumSurchargeCents = 0;
  if (input.premium) {
    const percent = config.premiumSurchargePercent;
    premiumSurchargeCents = roundHalfUp((subtotalCents * percent) / 100);
    steps.push(`Premium: +${percent} % auf ${formatEuro(subtotalCents)} = ${formatEuro(premiumSurchargeCents)}`);
  }
  // ANNAHME: Das Premium-Paket verlängert die Auftragsdauer nicht.
  const totalPriceCents = subtotalCents + premiumSurchargeCents;
  steps.push(`Gesamtpreis: ${formatEuro(totalPriceCents)}`);
  steps.push(`Gesamtdauer: ${formatMinutes(totalDurationMinutes)}`);

  return { leistungen, subtotalCents, premiumSurchargeCents, totalPriceCents, totalDurationMinutes, steps };
}
