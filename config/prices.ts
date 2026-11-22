/**
 * Alle Preis- und Zeitwerte der App (TK 4).
 * Geldbeträge in Cent, Dauern in Minuten, Aufschläge in ganzen Prozent.
 * Werte, die Anton noch nicht festgelegt hat, sind mit `// TESTWERT` markiert.
 */
import type {
  Bewuchs,
  LaubMenge,
  RasenZustand,
  Untergrund,
  Verwilderung,
} from "../lib/pricing/types";

export interface PriceConfig {
  /** Mindestpreis je Leistung in Cent. */
  minimumPriceCents: number;
  /** Premium-Aufschlag auf die Auftragssumme in Prozent. */
  premiumSurchargePercent: number;
  hecke: {
    /** Grundpreis je lfd. Meter, Höhe "bis" einschließlich. Letzte Stufe: Infinity. */
    priceTiers: { maxHeightM: number; centsPerMeter: number }[];
    /** Zeit je 10 m Hecke mit allen drei Teilen, Höhe "bis" einschließlich. */
    durationTiers: { maxHeightM: number; minutesPer10m: number }[];
    /** Auf wie viele Minuten die Gesamtdauer aller Hecken aufgerundet wird. */
    durationRoundingMinutes: number;
    surchargePercent: {
      verwilderung: Record<Verwilderung, number>;
      starkerRueckschnitt: number;
      erreichbarkeitEingeschraenkt: number;
    };
  };
  rasen: {
    /** Stützstellen der Staffel, aufsteigend nach Fläche. */
    tiers: { flaecheM2: number; priceCents: number; minutes: number }[];
    /** Über der letzten Stützstelle: Preis in Cent je weiterem m². */
    extraCentsPerM2: number;
    /** Über der letzten Stützstelle: Minuten je weiterem m². */
    extraMinutesPerM2: number;
    /** Aufschlag auf den Preis in Prozent (Dauer bleibt unverändert). */
    surchargePercent: Record<RasenZustand, number>;
  };
  laub: {
    centsPerM2: Record<LaubMenge, number>;
    /** Dauer bis zu dieser Fläche in Minuten. */
    baseMinutes: number;
    baseUntilM2: number;
    /** Je weitere angefangene Stufe in m² kommen Minuten hinzu. */
    stepM2: number;
    stepMinutes: number;
  };
  unkraut: {
    flaecheCentsPerM2: Record<Untergrund, number>;
    kanteCentsPerM: Record<Untergrund, number>;
    surchargePercent: Record<Bewuchs, number>;
    /** Minuten je 10 Einheiten (m² bzw. lfd. Meter). */
    minutesPer10Units: number;
  };
}

export const prices: PriceConfig = {
  minimumPriceCents: 5000,
  premiumSurchargePercent: 20, // TESTWERT

  hecke: {
    priceTiers: [
      { maxHeightM: 0.8, centsPerMeter: 500 },
      { maxHeightM: 1.5, centsPerMeter: 700 },
      { maxHeightM: 2.0, centsPerMeter: 900 },
      { maxHeightM: 2.5, centsPerMeter: 1100 },
      { maxHeightM: 3.5, centsPerMeter: 1500 },
      { maxHeightM: Infinity, centsPerMeter: 2200 },
    ],
    durationTiers: [
      { maxHeightM: 1.5, minutesPer10m: 60 },
      { maxHeightM: 2.0, minutesPer10m: 100 },
      { maxHeightM: 2.5, minutesPer10m: 160 },
      { maxHeightM: 3.5, minutesPer10m: 160 }, // TESTWERT
      { maxHeightM: Infinity, minutesPer10m: 210 },
    ],
    durationRoundingMinutes: 60,
    surchargePercent: {
      verwilderung: {
        leicht: 0,
        mittel: 2, // laut FK noch offen: 2 % oder 20 %
        stark: 20, // TESTWERT
      },
      starkerRueckschnitt: 10,
      erreichbarkeitEingeschraenkt: 10,
    },
  },

  rasen: {
    tiers: [
      { flaecheM2: 30, priceCents: 5000, minutes: 34 },
      { flaecheM2: 50, priceCents: 5000, minutes: 38 },
      { flaecheM2: 75, priceCents: 7500, minutes: 41 },
      { flaecheM2: 100, priceCents: 9000, minutes: 45 },
      { flaecheM2: 150, priceCents: 12000, minutes: 52 },
      { flaecheM2: 250, priceCents: 18000, minutes: 68 },
      { flaecheM2: 400, priceCents: 22500, minutes: 90 },
      { flaecheM2: 600, priceCents: 28500, minutes: 120 },
      { flaecheM2: 1000, priceCents: 40500, minutes: 180 },
    ],
    extraCentsPerM2: 30, // TESTWERT
    extraMinutesPerM2: 0.15, // TESTWERT
    surchargePercent: { normal: 0, verwildert: 15 },
  },

  laub: {
    centsPerM2: { wenig: 30, viel: 50 },
    baseMinutes: 60,
    baseUntilM2: 100,
    stepM2: 100,
    stepMinutes: 30,
  },

  unkraut: {
    // TESTWERT (alle Unkraut-Werte)
    flaecheCentsPerM2: { rasen: 200, pflaster: 300, lose_steine: 250 }, // TESTWERT
    kanteCentsPerM: { rasen: 150, pflaster: 200, lose_steine: 150 }, // TESTWERT
    surchargePercent: { wenig: 0, viel: 30 }, // TESTWERT
    minutesPer10Units: 30, // TESTWERT
  },
};
