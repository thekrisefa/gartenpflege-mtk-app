import type {
  Bewuchs,
  Erreichbarkeit,
  HeckenTeil,
  LaubMenge,
  Leistungsart,
  RasenZustand,
  UnkrautForm,
  Untergrund,
  Verwilderung,
} from "../pricing/types";
import type { HoehenStufeId } from "./types";

export interface Option<T extends string> {
  value: T;
  label: string;
}

/**
 * Höhenstufen (FK 3.2.1). `hoeheM` ist der Höhenwert innerhalb der Stufe, mit dem
 * die Preislogik rechnet (Vorgabe: obere Grenze der Stufe, "über 3,5 m" = 4,0 m).
 */
export const HOEHEN_STUFEN: readonly (Option<HoehenStufeId> & { hoeheM: number })[] = [
  { value: "bis_0_8", label: "bis 0,8 m", hoeheM: 0.8 },
  { value: "0_8_bis_1_5", label: "0,8 bis 1,5 m", hoeheM: 1.5 },
  { value: "1_5_bis_2_0", label: "1,5 bis 2,0 m", hoeheM: 2.0 },
  { value: "2_0_bis_2_5", label: "2,0 bis 2,5 m", hoeheM: 2.5 },
  { value: "2_5_bis_3_5", label: "2,5 bis 3,5 m", hoeheM: 3.5 },
  { value: "ueber_3_5", label: "über 3,5 m", hoeheM: 4.0 },
];

export const TEIL_OPTIONS: readonly Option<HeckenTeil>[] = [
  { value: "oberseite", label: "Oberseite" },
  { value: "vorderseite", label: "Vorderseite" },
  { value: "rueckseite", label: "Rückseite" },
];

export const VERWILDERUNG_OPTIONS: readonly Option<Verwilderung>[] = [
  { value: "leicht", label: "Leicht" },
  { value: "mittel", label: "Mittel" },
  { value: "stark", label: "Stark" },
];

export const ERREICHBARKEIT_OPTIONS: readonly Option<Erreichbarkeit>[] = [
  { value: "gut", label: "Gut erreichbar" },
  { value: "eingeschraenkt", label: "Eingeschränkt erreichbar" },
];

export const RASEN_ZUSTAND_OPTIONS: readonly Option<RasenZustand>[] = [
  { value: "normal", label: "Normal" },
  { value: "verwildert", label: "Verwildert" },
];

export const LAUB_MENGE_OPTIONS: readonly Option<LaubMenge>[] = [
  { value: "wenig", label: "Wenig" },
  { value: "viel", label: "Viel" },
];

export const UNTERGRUND_OPTIONS: readonly Option<Untergrund>[] = [
  { value: "rasen", label: "Rasen" },
  { value: "pflaster", label: "Pflaster und Bordstein" },
  { value: "lose_steine", label: "Lose Steine (Kies, Schotter)" },
];

export const UNKRAUT_FORM_OPTIONS: readonly Option<UnkrautForm>[] = [
  { value: "flaeche", label: "Fläche" },
  { value: "kante", label: "Kante" },
];

export const BEWUCHS_OPTIONS: readonly Option<Bewuchs>[] = [
  { value: "wenig", label: "Wenig" },
  { value: "viel", label: "Viel" },
];

export interface LeistungInfo {
  art: Leistungsart;
  name: string;
  beschreibung: string;
  href: string;
}

/** Katalogleistungen (FK 3.1). */
export const LEISTUNGEN: readonly LeistungInfo[] = [
  {
    art: "heckenschnitt",
    name: "Heckenschnitt",
    beschreibung: "Hecken schneiden, je Hecke nach Länge und Höhe.",
    href: "/leistung/heckenschnitt",
  },
  {
    art: "rasenmaehen",
    name: "Rasenmähen",
    beschreibung: "Rasen mähen, nach Fläche.",
    href: "/leistung/rasenmaehen",
  },
  {
    art: "laubbeseitigung",
    name: "Laubbeseitigung",
    beschreibung: "Laub entfernen auf der Schwerpunktfläche.",
    href: "/leistung/laubbeseitigung",
  },
  {
    art: "unkrautentfernung",
    name: "Unkrautentfernung",
    beschreibung: "Unkraut entfernen auf Flächen und an Kanten.",
    href: "/leistung/unkrautentfernung",
  },
];

export const LEISTUNG_NAMEN: Record<Leistungsart, string> = {
  heckenschnitt: "Heckenschnitt",
  rasenmaehen: "Rasenmähen",
  laubbeseitigung: "Laubbeseitigung",
  unkrautentfernung: "Unkrautentfernung",
};

export function labelOf<T extends string>(options: readonly Option<T>[], value: T | ""): string {
  return options.find((o) => o.value === value)?.label ?? "";
}
