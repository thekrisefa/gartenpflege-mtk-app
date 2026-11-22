import type {
  Bewuchs,
  Erreichbarkeit,
  HeckenTeil,
  LaubMenge,
  RasenZustand,
  UnkrautForm,
  Untergrund,
  Verwilderung,
} from "../pricing/types";

/** Die sechs Höhenstufen aus FK 3.2.1. */
export type HoehenStufeId = "bis_0_8" | "0_8_bis_1_5" | "1_5_bis_2_0" | "2_0_bis_2_5" | "2_5_bis_3_5" | "ueber_3_5";

export interface Address {
  /** Straße und Hausnummer. */
  strasse: string;
  plz: string;
  ort: string;
}

/**
 * Formularstände. Zahlen bleiben als Text, damit halbfertige Eingaben ("12,")
 * erhalten bleiben; leere Auswahl ist "".
 */
export interface HeckeDraft {
  id: string;
  bezeichnung: string;
  laenge: string;
  hoehe: HoehenStufeId | "";
  teile: HeckenTeil[];
  verwilderung: Verwilderung | "";
  starkerRueckschnitt: "ja" | "nein" | "";
  erreichbarkeit: Erreichbarkeit | "";
}

export interface RasenDraft {
  flaeche: string;
  zustand: RasenZustand | "";
}

export interface LaubDraft {
  flaeche: string;
  menge: LaubMenge | "";
}

export interface BereichDraft {
  id: string;
  untergrund: Untergrund | "";
  form: UnkrautForm | "";
  groesse: string;
  bewuchs: Bewuchs | "";
}

/** Kontaktdaten der Gastbuchung (FK 11). */
export interface ContactDraft {
  name: string;
  email: string;
  telefon: string;
}

/** Zwischenstand der Buchung. Wird (ohne Fotos) im localStorage gespeichert. */
export interface BookingState {
  version: 1;
  address: Address;
  hecken: HeckeDraft[];
  rasen: RasenDraft | null;
  laub: LaubDraft | null;
  unkraut: BereichDraft[];
  premium: boolean;
  infos: string;
  /** Gewählter Tag als "JJJJ-MM-TT" (FK 5, nur der Tag), "" solange keiner gewählt ist. */
  termin: string;
  contact: ContactDraft;
}

/** Ein Foto, das nur im Speicher des Browsers liegt (Upload folgt in Paket 6). */
export interface PhotoEntry {
  id: string;
  file: File;
  /** Object-URL für die Vorschau. */
  url: string;
}

/** Fotos je Eigentümer: Hecken-ID, Bereichs-ID, "rasen" oder "laub". */
export type PhotoMap = Record<string, PhotoEntry[]>;
