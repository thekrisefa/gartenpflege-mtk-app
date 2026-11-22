import type { Leistungsart } from "../pricing/types";
import type { BereichDraft, BookingState, HeckeDraft, LaubDraft, RasenDraft } from "./types";

export function newId(): string {
  // Kein crypto.randomUUID: fehlt in unsicheren Kontexten (z. B. http im lokalen Netz).
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function emptyHecke(): HeckeDraft {
  return {
    id: newId(),
    bezeichnung: "",
    laenge: "",
    hoehe: "",
    teile: [],
    verwilderung: "",
    starkerRueckschnitt: "",
    erreichbarkeit: "",
  };
}

export function emptyRasen(): RasenDraft {
  return { flaeche: "", zustand: "" };
}

export function emptyLaub(): LaubDraft {
  return { flaeche: "", menge: "" };
}

export function emptyBereich(): BereichDraft {
  return { id: newId(), untergrund: "", form: "", groesse: "", bewuchs: "" };
}

export function defaultState(): BookingState {
  return {
    version: 1,
    address: { strasse: "", plz: "", ort: "" },
    hecken: [],
    rasen: null,
    laub: null,
    unkraut: [],
    premium: false,
    infos: "",
    termin: "",
    contact: { name: "", email: "", telefon: "" },
  };
}

function upsert<T extends { id: string }>(list: readonly T[], item: T): T[] {
  return list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
}

export function upsertHecke(state: BookingState, hecke: HeckeDraft): BookingState {
  return { ...state, hecken: upsert(state.hecken, hecke) };
}

export function removeHecke(state: BookingState, id: string): BookingState {
  return { ...state, hecken: state.hecken.filter((h) => h.id !== id) };
}

export function upsertBereich(state: BookingState, bereich: BereichDraft): BookingState {
  return { ...state, unkraut: upsert(state.unkraut, bereich) };
}

export function removeBereich(state: BookingState, id: string): BookingState {
  return { ...state, unkraut: state.unkraut.filter((b) => b.id !== id) };
}

/** Entfernt eine ganze Leistung aus dem Auftrag. */
export function removeLeistung(state: BookingState, art: Leistungsart): BookingState {
  switch (art) {
    case "heckenschnitt":
      return { ...state, hecken: [] };
    case "rasenmaehen":
      return { ...state, rasen: null };
    case "laubbeseitigung":
      return { ...state, laub: null };
    case "unkrautentfernung":
      return { ...state, unkraut: [] };
  }
}

/** Jede Leistungsart höchstens einmal; Hecken und Bereiche sammeln sich innerhalb ihrer Leistung. */
export function hasLeistung(state: BookingState, art: Leistungsart): boolean {
  switch (art) {
    case "heckenschnitt":
      return state.hecken.length > 0;
    case "rasenmaehen":
      return state.rasen !== null;
    case "laubbeseitigung":
      return state.laub !== null;
    case "unkrautentfernung":
      return state.unkraut.length > 0;
  }
}

export function leistungenImAuftrag(state: BookingState): Leistungsart[] {
  const alle: Leistungsart[] = ["heckenschnitt", "rasenmaehen", "laubbeseitigung", "unkrautentfernung"];
  return alle.filter((art) => hasLeistung(state, art));
}

/** Schlüssel der Fotos, die zu einer Leistung gehören. */
export function photoKeysOf(state: BookingState, art: Leistungsart): string[] {
  switch (art) {
    case "heckenschnitt":
      return state.hecken.map((h) => h.id);
    case "rasenmaehen":
      return ["rasen"];
    case "laubbeseitigung":
      return ["laub"];
    case "unkrautentfernung":
      return state.unkraut.map((b) => b.id);
  }
}
