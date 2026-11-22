import { HOEHEN_STUFEN } from "./options";
import { defaultState } from "./state";
import type { BereichDraft, BookingState, HeckeDraft } from "./types";

/** Zwischenstand im localStorage (FK/TK 5). Fotos werden nie gespeichert. */
export const STORAGE_KEY = "gartenpflege-mtk:buchung:v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** localStorage kann fehlen oder beim Zugriff werfen (Privatmodus, blockierte Cookies). */
export function getBrowserStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, max = 5000): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | "" {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : "";
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function id(value: unknown, fallback: string): string {
  return typeof value === "string" && value !== "" ? value.slice(0, 100) : fallback;
}

const HOEHEN_IDS = HOEHEN_STUFEN.map((s) => s.value);

function sanitizeHecke(raw: unknown, index: number): HeckeDraft | null {
  if (!isRecord(raw)) return null;
  const teile = list(raw.teile)
    .map((t) => oneOf(t, ["oberseite", "vorderseite", "rueckseite"] as const))
    .filter((t): t is "oberseite" | "vorderseite" | "rueckseite" => t !== "");
  return {
    id: id(raw.id, `hecke-${index}`),
    bezeichnung: str(raw.bezeichnung, 100),
    laenge: str(raw.laenge, 20),
    hoehe: oneOf(raw.hoehe, HOEHEN_IDS),
    teile: Array.from(new Set(teile)),
    verwilderung: oneOf(raw.verwilderung, ["leicht", "mittel", "stark"] as const),
    starkerRueckschnitt: oneOf(raw.starkerRueckschnitt, ["ja", "nein"] as const),
    erreichbarkeit: oneOf(raw.erreichbarkeit, ["gut", "eingeschraenkt"] as const),
  };
}

function sanitizeBereich(raw: unknown, index: number): BereichDraft | null {
  if (!isRecord(raw)) return null;
  return {
    id: id(raw.id, `bereich-${index}`),
    untergrund: oneOf(raw.untergrund, ["rasen", "pflaster", "lose_steine"] as const),
    form: oneOf(raw.form, ["flaeche", "kante"] as const),
    groesse: str(raw.groesse, 20),
    bewuchs: oneOf(raw.bewuchs, ["wenig", "viel"] as const),
  };
}

/** Macht aus beliebigem JSON einen gültigen Zwischenstand; unbrauchbare Teile entfallen. */
export function sanitizeState(raw: unknown): BookingState {
  const base = defaultState();
  if (!isRecord(raw) || raw.version !== 1) return base;
  const address = isRecord(raw.address) ? raw.address : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  return {
    version: 1,
    address: { strasse: str(address.strasse, 200), plz: str(address.plz, 10), ort: str(address.ort, 100) },
    hecken: list(raw.hecken)
      .map(sanitizeHecke)
      .filter((h): h is HeckeDraft => h !== null),
    rasen: isRecord(raw.rasen)
      ? { flaeche: str(raw.rasen.flaeche, 20), zustand: oneOf(raw.rasen.zustand, ["normal", "verwildert"] as const) }
      : null,
    laub: isRecord(raw.laub)
      ? { flaeche: str(raw.laub.flaeche, 20), menge: oneOf(raw.laub.menge, ["wenig", "viel"] as const) }
      : null,
    unkraut: list(raw.unkraut)
      .map(sanitizeBereich)
      .filter((b): b is BereichDraft => b !== null),
    premium: raw.premium === true,
    infos: str(raw.infos, 2000),
    termin: typeof raw.termin === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.termin) ? raw.termin : "",
    contact: {
      name: str(contact.name, 100),
      email: str(contact.email, 254),
      telefon: str(contact.telefon, 30),
    },
  };
}

export function loadState(storage: StorageLike | null = getBrowserStorage()): BookingState {
  if (!storage) return defaultState();
  try {
    const text = storage.getItem(STORAGE_KEY);
    return text ? sanitizeState(JSON.parse(text)) : defaultState();
  } catch {
    return defaultState();
  }
}

/** Gibt false zurück, wenn das Speichern nicht geklappt hat (z. B. Speicher voll). */
export function saveState(state: BookingState, storage: StorageLike | null = getBrowserStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage: StorageLike | null = getBrowserStorage()): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // Nichts zu tun: ohne Speicher gibt es auch nichts zu löschen.
  }
}
