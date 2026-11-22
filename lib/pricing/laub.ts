import { prices, type PriceConfig } from "../../config/prices";
import {
  applyMinimum,
  assertOption,
  assertPositive,
  ceilTolerant,
  formatEuro,
  formatMinutes,
  formatNumber,
  roundHalfUp,
} from "./money";
import type { LaubInput, LeistungResult } from "./types";

/** Laubbeseitigung nach Schwerpunktfläche und Laubmenge (FK 3.2.3). */
export function calculateLaubbeseitigung(input: LaubInput, config: PriceConfig = prices): LeistungResult {
  assertPositive(input.flaecheM2, "Die Fläche für die Laubbeseitigung muss größer als 0 m² sein.");
  assertOption(input.menge, ["wenig", "viel"], "Bitte wählen Sie die Laubmenge aus.");

  const cfg = config.laub;
  const steps: string[] = [];

  const perM2 = cfg.centsPerM2[input.menge];
  const rawCents = roundHalfUp(input.flaecheM2 * perM2);
  steps.push(
    `Preis: ${formatNumber(input.flaecheM2)} m² × ${formatEuro(perM2)} (Laub ${input.menge}) = ${formatEuro(rawCents)}`,
  );
  const priceCents = applyMinimum(rawCents, config.minimumPriceCents, steps, "Laubbeseitigung");

  const extraSteps =
    input.flaecheM2 <= cfg.baseUntilM2 ? 0 : ceilTolerant((input.flaecheM2 - cfg.baseUntilM2) / cfg.stepM2);
  const durationMinutes = cfg.baseMinutes + extraSteps * cfg.stepMinutes;
  steps.push(
    `Dauer: bis ${cfg.baseUntilM2} m² ${formatMinutes(cfg.baseMinutes)}, dazu ${extraSteps} × ${formatMinutes(cfg.stepMinutes)} für je weitere angefangene ${cfg.stepM2} m² = ${formatMinutes(durationMinutes)}`,
  );

  return { leistung: "laubbeseitigung", priceCents, durationMinutes, steps };
}
