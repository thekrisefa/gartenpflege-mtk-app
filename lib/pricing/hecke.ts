import { prices, type PriceConfig } from "../../config/prices";
import { PricingError } from "./errors";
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
import type { HeckeInput, HeckeResult, HeckenTeil, LeistungResult } from "./types";

const TEILE: readonly HeckenTeil[] = ["oberseite", "vorderseite", "rueckseite"];
const TEIL_NAMEN: Record<HeckenTeil, string> = {
  oberseite: "Oberseite",
  vorderseite: "Vorderseite",
  rueckseite: "Rückseite",
};

function validate(hecke: HeckeInput): HeckenTeil[] {
  assertPositive(hecke.laengeM, "Die Länge der Hecke muss größer als 0 sein.");
  assertPositive(hecke.hoeheM, "Die Höhe der Hecke muss größer als 0 sein.");
  if (!hecke.teile || hecke.teile.length === 0) {
    throw new PricingError("Bitte wählen Sie mindestens einen Teil der Hecke aus (Oberseite, Vorderseite oder Rückseite).");
  }
  for (const teil of hecke.teile) {
    assertOption(teil, TEILE, "Unbekannter Teil der Hecke. Erlaubt sind Oberseite, Vorderseite und Rückseite.");
  }
  assertOption(hecke.verwilderung, ["leicht", "mittel", "stark"], "Bitte wählen Sie die Verwilderung der Hecke aus.");
  assertOption(hecke.erreichbarkeit, ["gut", "eingeschraenkt"], "Bitte wählen Sie die Erreichbarkeit der Hecke aus.");
  // Doppelte Teile zählen nur einmal.
  return TEILE.filter((t) => hecke.teile.includes(t));
}

/**
 * Preis und Dauer einer einzelnen Hecke. Mindestpreis und Aufrundung der
 * Dauer gelten erst für die Summe aller Hecken (siehe calculateHeckenschnitt).
 * Der Preis ist auf Cent gerundet, die Dauer ist nicht gerundet.
 */
export function calculateHecke(hecke: HeckeInput, config: PriceConfig = prices): HeckeResult {
  const teile = validate(hecke);
  const cfg = config.hecke;
  const steps: string[] = [];

  // ANNAHME: Die Obergrenze einer Höhenstufe gehört zur niedrigeren Stufe
  // ("bis 0,8 m" gilt einschließlich 0,8 m).
  const priceTier = cfg.priceTiers.find((t) => hecke.hoeheM <= t.maxHeightM)!;
  const durationTier = cfg.durationTiers.find((t) => hecke.hoeheM <= t.maxHeightM)!;
  const anzahl = teile.length;

  const verwilderung = cfg.surchargePercent.verwilderung[hecke.verwilderung];
  const rueckschnitt = hecke.starkerRueckschnitt ? cfg.surchargePercent.starkerRueckschnitt : 0;
  const erreichbarkeit =
    hecke.erreichbarkeit === "eingeschraenkt" ? cfg.surchargePercent.erreichbarkeitEingeschraenkt : 0;
  // Aufschläge werden addiert und dann auf den Preis aufgeschlagen.
  const aufschlag = verwilderung + rueckschnitt + erreichbarkeit;

  steps.push(
    `Grundpreis bei Höhe ${formatNumber(hecke.hoeheM)} m: ${formatEuro(priceTier.centsPerMeter)} je lfd. Meter`,
  );
  steps.push(
    `Teile: ${teile.map((t) => TEIL_NAMEN[t]).join(", ")} = ${anzahl}/3`,
  );
  steps.push(
    `Aufschläge: Verwilderung ${hecke.verwilderung} ${verwilderung} %, starker Rückschnitt ${rueckschnitt} %, Erreichbarkeit ${erreichbarkeit} % = ${aufschlag} %`,
  );

  // Ganzzahlig-nah gerechnet, um Fließkommafehler zu vermeiden.
  const priceCents = roundHalfUp(
    (hecke.laengeM * priceTier.centsPerMeter * anzahl * (100 + aufschlag)) / 300,
  );
  steps.push(
    `Preis: ${formatNumber(hecke.laengeM)} m × ${formatEuro(priceTier.centsPerMeter)} × ${anzahl}/3 × ${formatNumber(1 + aufschlag / 100)} = ${formatEuro(priceCents)}`,
  );

  const durationMinutes = (hecke.laengeM / 10) * durationTier.minutesPer10m * (anzahl / 3);
  steps.push(
    `Dauer: ${formatNumber(hecke.laengeM)} m / 10 × ${durationTier.minutesPer10m} Min. × ${anzahl}/3 = ${formatMinutes(durationMinutes)}`,
  );

  return { priceCents, durationMinutes, steps };
}

/**
 * Heckenschnitt für alle Hecken eines Auftrags. Der Mindestpreis gilt für die
 * Summe aller Hecken, die Dauer wird für die Summe auf volle 60 Minuten aufgerundet.
 */
export function calculateHeckenschnitt(
  hecken: readonly HeckeInput[],
  config: PriceConfig = prices,
): LeistungResult {
  if (!hecken || hecken.length === 0) {
    throw new PricingError("Bitte legen Sie mindestens eine Hecke an.");
  }
  const steps: string[] = [];
  let sumCents = 0;
  let sumMinutes = 0;

  hecken.forEach((hecke, index) => {
    const result = calculateHecke(hecke, config);
    const name = hecke.bezeichnung?.trim() ? ` (${hecke.bezeichnung.trim()})` : "";
    steps.push(`Hecke ${index + 1}${name}:`);
    steps.push(...result.steps.map((s) => `  ${s}`));
    // ANNAHME: Der Preis jeder Hecke wird einzeln auf Cent gerundet und dann summiert.
    sumCents += result.priceCents;
    sumMinutes += result.durationMinutes;
  });

  steps.push(`Summe aller Hecken: ${formatEuro(sumCents)}`);
  const priceCents = applyMinimum(sumCents, config.minimumPriceCents, steps, "Heckenschnitt gesamt");

  const rounding = config.hecke.durationRoundingMinutes;
  const durationMinutes = ceilTolerant(sumMinutes / rounding) * rounding;
  steps.push(
    `Dauer: Summe ${formatMinutes(sumMinutes)}, aufgerundet auf volle ${rounding} Minuten = ${formatMinutes(durationMinutes)}`,
  );

  return { leistung: "heckenschnitt", priceCents, durationMinutes, steps };
}
