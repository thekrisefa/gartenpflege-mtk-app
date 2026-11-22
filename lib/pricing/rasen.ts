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
import type { LeistungResult, RasenInput } from "./types";

/** Preis (Cent, ungerundet) und Dauer (Minuten, ungerundet) aus der Staffel. */
function lookup(flaecheM2: number, config: PriceConfig, steps: string[]) {
  const { tiers, extraCentsPerM2, extraMinutesPerM2 } = config.rasen;
  const first = tiers[0];
  const last = tiers[tiers.length - 1];

  if (flaecheM2 <= first.flaecheM2) {
    steps.push(`Fläche ${formatNumber(flaecheM2)} m² liegt unter oder bei ${first.flaecheM2} m²: es gilt die Stufe ${first.flaecheM2} m²`);
    return { price: first.priceCents, minutes: first.minutes };
  }
  if (flaecheM2 > last.flaecheM2) {
    const extra = flaecheM2 - last.flaecheM2;
    const price = last.priceCents + extra * extraCentsPerM2;
    const minutes = last.minutes + extra * extraMinutesPerM2;
    steps.push(
      `Fläche über ${last.flaecheM2} m²: ${formatEuro(last.priceCents)} + ${formatNumber(extra)} m² × ${formatEuro(extraCentsPerM2)} = ${formatEuro(roundHalfUp(price))}; ` +
        `${last.minutes} Min. + ${formatNumber(extra)} m² × ${formatNumber(extraMinutesPerM2)} Min. = ${formatMinutes(minutes)}`,
    );
    return { price, minutes };
  }
  const upperIndex = tiers.findIndex((t) => flaecheM2 <= t.flaecheM2);
  const upper = tiers[upperIndex];
  if (upper.flaecheM2 === flaecheM2) {
    steps.push(`Stufe ${upper.flaecheM2} m²: ${formatEuro(upper.priceCents)}, ${formatMinutes(upper.minutes)}`);
    return { price: upper.priceCents, minutes: upper.minutes };
  }
  const lower = tiers[upperIndex - 1];
  const share = (flaecheM2 - lower.flaecheM2) / (upper.flaecheM2 - lower.flaecheM2);
  const price = lower.priceCents + share * (upper.priceCents - lower.priceCents);
  const minutes = lower.minutes + share * (upper.minutes - lower.minutes);
  steps.push(
    `Linear zwischen ${lower.flaecheM2} m² (${formatEuro(lower.priceCents)}, ${formatMinutes(lower.minutes)}) und ${upper.flaecheM2} m² (${formatEuro(upper.priceCents)}, ${formatMinutes(upper.minutes)}): ` +
      `Anteil ${formatNumber(share)} → ${formatEuro(roundHalfUp(price))}, ${formatMinutes(minutes)}`,
  );
  return { price, minutes };
}

/** Rasenmähen nach Preis- und Dauerstaffel (FK 3.2.2). */
export function calculateRasenmaehen(input: RasenInput, config: PriceConfig = prices): LeistungResult {
  assertPositive(input.flaecheM2, "Die Rasenfläche muss größer als 0 m² sein.");
  assertOption(input.zustand, ["normal", "verwildert"], "Bitte wählen Sie den Zustand des Rasens aus.");

  const steps: string[] = [];
  const { price, minutes } = lookup(input.flaecheM2, config, steps);

  const aufschlag = config.rasen.surchargePercent[input.zustand];
  let priceCents = roundHalfUp(price);
  if (aufschlag > 0) {
    // Der Zustand ändert nur den Preis, die Dauer bleibt unverändert.
    priceCents = roundHalfUp((price * (100 + aufschlag)) / 100);
    steps.push(`Zustand ${input.zustand}: +${aufschlag} % auf den Preis = ${formatEuro(priceCents)}`);
  }
  priceCents = applyMinimum(priceCents, config.minimumPriceCents, steps, "Rasenmähen");

  // ANNAHME: Dauer wird auf volle Minuten aufgerundet.
  const durationMinutes = ceilTolerant(minutes);
  steps.push(`Dauer: ${formatMinutes(minutes)}, aufgerundet ${formatMinutes(durationMinutes)}`);

  return { leistung: "rasenmaehen", priceCents, durationMinutes, steps };
}
