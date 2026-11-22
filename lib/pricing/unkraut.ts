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
import type { LeistungResult, UnkrautBereichInput } from "./types";

const UNTERGRUND_NAMEN = { rasen: "Rasen", pflaster: "Pflaster", lose_steine: "lose Steine" } as const;

/** Unkrautentfernung für alle Bereiche (FK 3.2.4). Mindestpreis gilt für die Summe aller Bereiche. */
export function calculateUnkrautentfernung(
  bereiche: readonly UnkrautBereichInput[],
  config: PriceConfig = prices,
): LeistungResult {
  if (!bereiche || bereiche.length === 0) {
    throw new PricingError("Bitte legen Sie mindestens einen Bereich für die Unkrautentfernung an.");
  }
  const cfg = config.unkraut;
  const steps: string[] = [];
  let sumCents = 0;
  let sumUnits = 0;

  bereiche.forEach((bereich, index) => {
    const nr = index + 1;
    assertOption(bereich.untergrund, ["rasen", "pflaster", "lose_steine"], `Bereich ${nr}: Bitte wählen Sie den Untergrund aus.`);
    assertOption(bereich.form, ["flaeche", "kante"], `Bereich ${nr}: Bitte wählen Sie aus, ob es eine Fläche oder eine Kante ist.`);
    assertOption(bereich.bewuchs, ["wenig", "viel"], `Bereich ${nr}: Bitte wählen Sie den Bewuchs aus.`);
    assertPositive(bereich.groesse, `Bereich ${nr}: Die Größe muss größer als 0 sein.`);

    const isFlaeche = bereich.form === "flaeche";
    const unit = isFlaeche ? "m²" : "lfd. m";
    const unitCents = (isFlaeche ? cfg.flaecheCentsPerM2 : cfg.kanteCentsPerM)[bereich.untergrund];
    const aufschlag = cfg.surchargePercent[bereich.bewuchs];

    // ANNAHME: Der Preis jedes Bereichs wird einzeln auf Cent gerundet und dann summiert.
    const cents = roundHalfUp((bereich.groesse * unitCents * (100 + aufschlag)) / 100);
    sumCents += cents;
    sumUnits += bereich.groesse;
    steps.push(
      `Bereich ${nr} (${UNTERGRUND_NAMEN[bereich.untergrund]}, ${isFlaeche ? "Fläche" : "Kante"}, Bewuchs ${bereich.bewuchs}): ` +
        `${formatNumber(bereich.groesse)} ${unit} × ${formatEuro(unitCents)} × ${formatNumber(1 + aufschlag / 100)} = ${formatEuro(cents)}`,
    );
  });

  steps.push(`Summe aller Bereiche: ${formatEuro(sumCents)}`);
  const priceCents = applyMinimum(sumCents, config.minimumPriceCents, steps, "Unkrautentfernung gesamt");

  // ANNAHME: m² und lfd. Meter zählen als gleiche Einheit; die Dauer der Summe wird auf volle Minuten aufgerundet.
  const minutes = (sumUnits / 10) * cfg.minutesPer10Units;
  const durationMinutes = ceilTolerant(minutes);
  steps.push(
    `Dauer: ${formatNumber(sumUnits)} Einheiten / 10 × ${cfg.minutesPer10Units} Min. = ${formatMinutes(minutes)}, aufgerundet ${formatMinutes(durationMinutes)}`,
  );

  return { leistung: "unkrautentfernung", priceCents, durationMinutes, steps };
}
