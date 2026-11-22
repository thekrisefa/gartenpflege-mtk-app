/**
 * Zentrale Zuordnung der Referenzbilder (FK 4.2).
 * Echte Illustrationen gibt es noch nicht: Einträge ohne `src` zeigen eine
 * neutrale Platzhalter-Kachel mit Beschriftung. Zum Austauschen genügt es,
 * bei einem Eintrag `src` (z. B. "/referenz/hecke-leicht.svg") zu setzen.
 * Schlüssel: "<bereich>.<feld>.<wert>".
 */
export interface ReferenceImage {
  /** Beschriftung der Kachel. */
  label: string;
  /** Pfad zum Bild unter /public; weglassen = Platzhalter. */
  src?: string;
  /** Bildbeschreibung für Screenreader; Standard ist die Beschriftung. */
  alt?: string;
}

export const referenceImages: Record<string, ReferenceImage> = {
  "hecke.verwilderung.leicht": { label: "Leicht verwildert" },
  "hecke.verwilderung.mittel": { label: "Mittel verwildert" },
  "hecke.verwilderung.stark": { label: "Stark verwildert" },

  "rasen.zustand.normal": { label: "Normaler Rasen" },
  "rasen.zustand.verwildert": { label: "Verwilderter Rasen" },

  "laub.menge.wenig": { label: "Wenig Laub" },
  "laub.menge.viel": { label: "Viel Laub" },

  "unkraut.untergrund.rasen": { label: "Rasen" },
  "unkraut.untergrund.pflaster": { label: "Pflaster und Bordstein" },
  "unkraut.untergrund.lose_steine": { label: "Lose Steine" },

  "unkraut.form.flaeche": { label: "Fläche" },
  "unkraut.form.kante": { label: "Kante" },

  "unkraut.bewuchs.wenig": { label: "Wenig Bewuchs" },
  "unkraut.bewuchs.viel": { label: "Viel Bewuchs" },
};

export function getReferenceImage(key: string, fallbackLabel: string): ReferenceImage {
  return referenceImages[key] ?? { label: fallbackLabel };
}
