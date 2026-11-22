/**
 * Typen der Preis- und Zeitlogik (FK 3.2, TK 4).
 * Geldbeträge sind immer ganze Cent, Dauern immer Minuten.
 */

export type HeckenTeil = "oberseite" | "vorderseite" | "rueckseite";
export type Verwilderung = "leicht" | "mittel" | "stark";
export type Erreichbarkeit = "gut" | "eingeschraenkt";
export type RasenZustand = "normal" | "verwildert";
export type LaubMenge = "wenig" | "viel";
export type Untergrund = "rasen" | "pflaster" | "lose_steine";
export type UnkrautForm = "flaeche" | "kante";
export type Bewuchs = "wenig" | "viel";

export type Leistungsart =
  | "heckenschnitt"
  | "rasenmaehen"
  | "laubbeseitigung"
  | "unkrautentfernung";

export interface HeckeInput {
  /** Freitext, nur zur Anzeige (z. B. "Hecke zur Straße"). */
  bezeichnung?: string;
  /** Länge in lfd. Metern. */
  laengeM: number;
  /** Höhe in Metern. */
  hoeheM: number;
  /** Zu schneidende Teile, mindestens eines. */
  teile: readonly HeckenTeil[];
  verwilderung: Verwilderung;
  starkerRueckschnitt: boolean;
  erreichbarkeit: Erreichbarkeit;
}

export interface RasenInput {
  /** Summe aller Teilflächen in m². */
  flaecheM2: number;
  zustand: RasenZustand;
}

export interface LaubInput {
  /** Schwerpunktfläche in m². */
  flaecheM2: number;
  menge: LaubMenge;
}

export interface UnkrautBereichInput {
  untergrund: Untergrund;
  form: UnkrautForm;
  /** m² bei Fläche, lfd. Meter bei Kante. */
  groesse: number;
  bewuchs: Bewuchs;
}

/** Ergebnis einer Leistung. */
export interface LeistungResult {
  leistung: Leistungsart;
  /** Preis in Cent, nach Mindestpreis. */
  priceCents: number;
  /** Dauer in Minuten. */
  durationMinutes: number;
  /** Nachvollziehbare Rechenschritte auf Deutsch, für Anzeige und Tests. */
  steps: string[];
}

/** Ergebnis einer einzelnen Hecke (vor Mindestpreis und Rundung der Dauer). */
export interface HeckeResult {
  priceCents: number;
  /** Ungerundete Dauer dieser Hecke in Minuten. */
  durationMinutes: number;
  steps: string[];
}

export interface AuftragInput {
  /** Alle Hecken des Auftrags. Leer oder weggelassen: nicht gebucht. */
  hecken?: readonly HeckeInput[];
  rasen?: RasenInput;
  laub?: LaubInput;
  /** Alle Unkraut-Bereiche. Leer oder weggelassen: nicht gebucht. */
  unkraut?: readonly UnkrautBereichInput[];
  /** Paket Premium statt Basis (FK 3.3). */
  premium?: boolean;
}

export interface AuftragResult {
  leistungen: LeistungResult[];
  /** Summe der Leistungen nach Mindestpreisen, vor Premium. */
  subtotalCents: number;
  /** Premium-Aufschlag in Cent (0 bei Basis). */
  premiumSurchargeCents: number;
  /** Gesamtpreis in Cent. */
  totalPriceCents: number;
  /** Summe der Leistungsdauern in Minuten. */
  totalDurationMinutes: number;
  steps: string[];
}
