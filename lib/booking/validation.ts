import { isInServiceArea, isValidPlzFormat, normalizePlz } from "../../config/service-area";
import { parseDecimal } from "./parse";
import type { Leistungsart } from "../pricing/types";
import { leistungenImAuftrag } from "./state";
import type { Address, BereichDraft, BookingState, HeckeDraft, LaubDraft, RasenDraft } from "./types";

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const FOTO_PFLICHT = "Bitte fügen Sie mindestens ein Foto hinzu.";

function checkNumber(text: string, message: string): string | undefined {
  const value = parseDecimal(text);
  return value === null || value <= 0 ? message : undefined;
}

/** `photoCount` null: Fotos nicht prüfen (z. B. für die Preisberechnung). */
function checkPhotos(photoCount: number | null): string | undefined {
  return photoCount !== null && photoCount < 1 ? FOTO_PFLICHT : undefined;
}

function compact<K extends string>(errors: FieldErrors<K>): FieldErrors<K> {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v !== undefined)) as FieldErrors<K>;
}

export type AddressField = "strasse" | "plz" | "ort";

export function validateAddress(address: Address): FieldErrors<AddressField> {
  const errors: FieldErrors<AddressField> = {};
  if (address.strasse.trim() === "") errors.strasse = "Bitte geben Sie Straße und Hausnummer ein.";
  if (!isValidPlzFormat(address.plz)) errors.plz = "Bitte geben Sie eine fünfstellige Postleitzahl ein.";
  if (address.ort.trim() === "") errors.ort = "Bitte geben Sie Ihren Ort ein.";
  return errors;
}

/** Adresse vollständig und im Einzugsgebiet. */
export function isAddressAccepted(address: Address): boolean {
  return Object.keys(validateAddress(address)).length === 0 && isInServiceArea(normalizePlz(address.plz));
}

export type HeckeField =
  | "laenge"
  | "hoehe"
  | "teile"
  | "verwilderung"
  | "starkerRueckschnitt"
  | "erreichbarkeit"
  | "fotos";

export function validateHecke(d: HeckeDraft, photoCount: number | null): FieldErrors<HeckeField> {
  return compact<HeckeField>({
    laenge: checkNumber(d.laenge, "Bitte geben Sie die Länge in Metern ein (größer als 0)."),
    hoehe: d.hoehe === "" ? "Bitte wählen Sie die Höhe der Hecke aus." : undefined,
    teile: d.teile.length === 0 ? "Bitte wählen Sie mindestens einen Teil der Hecke aus." : undefined,
    verwilderung: d.verwilderung === "" ? "Bitte wählen Sie die Verwilderung aus." : undefined,
    starkerRueckschnitt: d.starkerRueckschnitt === "" ? "Bitte wählen Sie Ja oder Nein." : undefined,
    erreichbarkeit: d.erreichbarkeit === "" ? "Bitte wählen Sie die Erreichbarkeit aus." : undefined,
    fotos: checkPhotos(photoCount),
  });
}

export type RasenField = "flaeche" | "zustand" | "fotos";

export function validateRasen(d: RasenDraft, photoCount: number | null): FieldErrors<RasenField> {
  return compact<RasenField>({
    flaeche: checkNumber(d.flaeche, "Bitte geben Sie die Rasenfläche in m² ein (größer als 0)."),
    zustand: d.zustand === "" ? "Bitte wählen Sie den Zustand des Rasens aus." : undefined,
    fotos: checkPhotos(photoCount),
  });
}

export type LaubField = "flaeche" | "menge" | "fotos";

export function validateLaub(d: LaubDraft, photoCount: number | null): FieldErrors<LaubField> {
  return compact<LaubField>({
    flaeche: checkNumber(d.flaeche, "Bitte geben Sie die Schwerpunktfläche in m² ein (größer als 0)."),
    menge: d.menge === "" ? "Bitte wählen Sie die Laubmenge aus." : undefined,
    fotos: checkPhotos(photoCount),
  });
}

export type BereichField = "untergrund" | "form" | "groesse" | "bewuchs" | "fotos";

export function validateBereich(d: BereichDraft, photoCount: number | null): FieldErrors<BereichField> {
  const einheit = d.form === "kante" ? "in laufenden Metern" : "in m²";
  return compact<BereichField>({
    untergrund: d.untergrund === "" ? "Bitte wählen Sie den Untergrund aus." : undefined,
    form: d.form === "" ? "Bitte wählen Sie Fläche oder Kante aus." : undefined,
    groesse: checkNumber(d.groesse, `Bitte geben Sie die Größe ${einheit} ein (größer als 0).`),
    bewuchs: d.bewuchs === "" ? "Bitte wählen Sie den Bewuchs aus." : undefined,
    fotos: checkPhotos(photoCount),
  });
}

/**
 * Leistungen im Auftrag, bei denen Angaben oder Fotos fehlen. Fotos liegen nur im Speicher
 * und fehlen nach dem Neuladen der Seite; dann muss der Kunde sie erneut hinzufügen.
 */
export function incompleteLeistungen(
  state: BookingState,
  photoCount: (key: string) => number,
): Leistungsart[] {
  const bad = (errors: object) => Object.keys(errors).length > 0;
  return leistungenImAuftrag(state).filter((art) => {
    switch (art) {
      case "heckenschnitt":
        return state.hecken.some((h) => bad(validateHecke(h, photoCount(h.id))));
      case "rasenmaehen":
        return bad(validateRasen(state.rasen!, photoCount("rasen")));
      case "laubbeseitigung":
        return bad(validateLaub(state.laub!, photoCount("laub")));
      case "unkrautentfernung":
        return state.unkraut.some((b) => bad(validateBereich(b, photoCount(b.id))));
    }
  });
}
