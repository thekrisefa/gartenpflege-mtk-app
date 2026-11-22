import { describe, expect, it } from "vitest";
import { calculateAuftrag } from "../pricing";
import { formatDuration } from "./format";
import { calcAuftrag, heckeToInput, hoeheToMeters, toAuftragInput } from "./mapping";
import { parseDecimal } from "./parse";
import { PHOTO_MAX_BYTES, checkPhoto, selectPhotos } from "./photos";
import {
  defaultState,
  emptyBereich,
  emptyHecke,
  hasLeistung,
  leistungenImAuftrag,
  removeLeistung,
  upsertHecke,
} from "./state";
import { STORAGE_KEY, loadState, sanitizeState, saveState, type StorageLike } from "./storage";
import type { BookingState, HeckeDraft } from "./types";
import { incompleteLeistungen, isAddressAccepted, validateAddress, validateHecke } from "./validation";

const hecke = (patch: Partial<HeckeDraft> = {}): HeckeDraft => ({
  ...emptyHecke(),
  laenge: "12",
  hoehe: "0_8_bis_1_5",
  teile: ["oberseite", "vorderseite", "rueckseite"],
  verwilderung: "mittel",
  starkerRueckschnitt: "nein",
  erreichbarkeit: "gut",
  ...patch,
});

function memoryStorage(initial?: string): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(STORAGE_KEY, initial);
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("parseDecimal", () => {
  it("liest deutsche Zahlen", () => {
    expect(parseDecimal("12")).toBe(12);
    expect(parseDecimal("12,5")).toBe(12.5);
    expect(parseDecimal("12.5")).toBe(12.5);
    expect(parseDecimal("1.000")).toBe(1000);
    expect(parseDecimal(" 1.250,5 ")).toBeNull(); // Tausenderpunkt mit Komma wird nicht unterstützt
  });
  it("lehnt Ungültiges ab", () => {
    for (const bad of ["", "abc", "1e3", "-4", "12,", "1,2,3"]) expect(parseDecimal(bad)).toBeNull();
  });
});

describe("Höhenstufen", () => {
  it("bildet jede Stufe auf den vorgegebenen Höhenwert ab", () => {
    expect(hoeheToMeters("bis_0_8")).toBe(0.8);
    expect(hoeheToMeters("0_8_bis_1_5")).toBe(1.5);
    expect(hoeheToMeters("1_5_bis_2_0")).toBe(2.0);
    expect(hoeheToMeters("2_0_bis_2_5")).toBe(2.5);
    expect(hoeheToMeters("2_5_bis_3_5")).toBe(3.5);
    expect(hoeheToMeters("ueber_3_5")).toBe(4.0);
  });
});

describe("Abbildung auf AuftragInput", () => {
  it("ergibt für das FK-Beispiel 85,68 € und für Laub 150,00 €", () => {
    const state: BookingState = {
      ...defaultState(),
      hecken: [hecke({ bezeichnung: " Hecke zur Straße " })],
      laub: { flaeche: "300", menge: "viel" },
    };
    const input = toAuftragInput(state);
    expect(input.hecken).toEqual([
      {
        bezeichnung: "Hecke zur Straße",
        laengeM: 12,
        hoeheM: 1.5,
        teile: ["oberseite", "vorderseite", "rueckseite"],
        verwilderung: "mittel",
        starkerRueckschnitt: false,
        erreichbarkeit: "gut",
      },
    ]);
    expect(input.laub).toEqual({ flaecheM2: 300, menge: "viel" });
    const result = calcAuftrag(state);
    expect(result.ok && result.result.leistungen.map((l) => l.priceCents)).toEqual([8568, 15000]);
    expect(result.ok && result.result.totalPriceCents).toBe(8568 + 15000);
  });

  it("Premium kommt aus lib/pricing", () => {
    const state: BookingState = { ...defaultState(), laub: { flaeche: "300", menge: "viel" } };
    const direct = calculateAuftrag({ laub: { flaecheM2: 300, menge: "viel" }, premium: true });
    const r = calcAuftrag(state, true);
    expect(r.ok && r.result.totalPriceCents).toBe(direct.totalPriceCents);
  });

  it("lässt unvollständige Einträge aus", () => {
    expect(heckeToInput(hecke({ hoehe: "" }))).toBeNull();
    const state: BookingState = { ...defaultState(), hecken: [hecke({ teile: [] })] };
    expect(toAuftragInput(state).hecken).toBeUndefined();
  });

  it("leerer Auftrag gibt eine Meldung statt eines Fehlers", () => {
    const r = calcAuftrag(defaultState());
    expect(r.ok).toBe(false);
  });
});

describe("Validierung", () => {
  it("prüft Pflichtfelder der Hecke inklusive Foto", () => {
    expect(Object.keys(validateHecke(emptyHecke(), 0)).sort()).toEqual(
      ["erreichbarkeit", "fotos", "hoehe", "laenge", "starkerRueckschnitt", "teile", "verwilderung"].sort(),
    );
    expect(validateHecke(hecke(), 1)).toEqual({});
    expect(validateHecke(hecke(), 0).fotos).toBeDefined();
    expect(validateHecke(hecke(), null)).toEqual({});
    expect(validateHecke(hecke({ laenge: "0" }), 1).laenge).toBeDefined();
  });

  it("prüft die Adresse", () => {
    expect(Object.keys(validateAddress({ strasse: "", plz: "1", ort: "" }))).toEqual(["strasse", "plz", "ort"]);
    expect(isAddressAccepted({ strasse: "Hauptstr. 1", plz: "65760", ort: "Eschborn" })).toBe(true);
    expect(isAddressAccepted({ strasse: "Hauptstr. 1", plz: "10115", ort: "Berlin" })).toBe(false);
  });

  it("erkennt Leistungen mit fehlenden Fotos", () => {
    const state: BookingState = { ...defaultState(), hecken: [hecke({ id: "h1" })], laub: { flaeche: "300", menge: "viel" } };
    expect(incompleteLeistungen(state, () => 1)).toEqual([]);
    expect(incompleteLeistungen(state, (k) => (k === "laub" ? 0 : 1))).toEqual(["laubbeseitigung"]);
    expect(incompleteLeistungen(state, () => 0)).toEqual(["heckenschnitt", "laubbeseitigung"]);
  });
});

describe("Zustandslogik", () => {
  it("jede Leistungsart höchstens einmal, Hecken sammeln sich", () => {
    let s = defaultState();
    s = upsertHecke(s, hecke({ id: "a" }));
    s = upsertHecke(s, hecke({ id: "b" }));
    s = upsertHecke(s, hecke({ id: "a", laenge: "5" }));
    expect(s.hecken.map((h) => [h.id, h.laenge])).toEqual([["a", "5"], ["b", "12"]]);
    expect(leistungenImAuftrag(s)).toEqual(["heckenschnitt"]);
    expect(hasLeistung(s, "rasenmaehen")).toBe(false);
    s = removeLeistung(s, "heckenschnitt");
    expect(leistungenImAuftrag(s)).toEqual([]);
    expect(emptyBereich().id).not.toBe(emptyBereich().id);
  });
});

describe("Zwischenstand im localStorage", () => {
  it("speichert und lädt", () => {
    const storage = memoryStorage();
    const state: BookingState = { ...defaultState(), hecken: [hecke({ id: "a" })], premium: true, infos: "Gartentor klemmt" };
    expect(saveState(state, storage)).toBe(true);
    expect(loadState(storage)).toEqual(state);
  });

  it("übersteht kaputte Daten, fehlenden und werfenden Speicher", () => {
    expect(loadState(memoryStorage("{kaputt"))).toEqual(defaultState());
    expect(loadState(memoryStorage('{"version":2}'))).toEqual(defaultState());
    expect(loadState(null)).toEqual(defaultState());
    expect(saveState(defaultState(), null)).toBe(false);
    const throwing: StorageLike = {
      getItem: () => {
        throw new Error("blockiert");
      },
      setItem: () => {
        throw new Error("voll");
      },
      removeItem: () => {},
    };
    expect(loadState(throwing)).toEqual(defaultState());
    expect(saveState(defaultState(), throwing)).toBe(false);
  });

  it("bereinigt ungültige Werte", () => {
    const s = sanitizeState({
      version: 1,
      address: { strasse: 5, plz: "65760", ort: "Eschborn" },
      hecken: [{ id: "x", laenge: "3", hoehe: "gigantisch", teile: ["oberseite", "oberseite", "dach"] }, 7],
      rasen: { flaeche: "10", zustand: "kaputt" },
      unkraut: "nein",
      premium: "ja",
    });
    expect(s.address).toEqual({ strasse: "", plz: "65760", ort: "Eschborn" });
    expect(s.hecken).toHaveLength(1);
    expect(s.hecken[0]).toMatchObject({ id: "x", hoehe: "", teile: ["oberseite"] });
    expect(s.rasen).toEqual({ flaeche: "10", zustand: "" });
    expect(s.unkraut).toEqual([]);
    expect(s.premium).toBe(false);
  });
});

describe("Fotos", () => {
  const ok = { name: "a.jpg", type: "image/jpeg", size: 1000 };
  it("erlaubt JPEG, PNG und HEIC bis 10 MB", () => {
    expect(checkPhoto(ok)).toBeNull();
    expect(checkPhoto({ name: "a.png", type: "image/png", size: 5 })).toBeNull();
    expect(checkPhoto({ name: "a.heic", type: "image/heic", size: 5 })).toBeNull();
    expect(checkPhoto({ name: "a.HEIC", type: "", size: 5 })).toBeNull();
    expect(checkPhoto({ name: "a.gif", type: "image/gif", size: 5 })).not.toBeNull();
    expect(checkPhoto({ name: "a.pdf", type: "", size: 5 })).not.toBeNull();
    expect(checkPhoto({ ...ok, size: PHOTO_MAX_BYTES })).toBeNull();
    expect(checkPhoto({ ...ok, size: PHOTO_MAX_BYTES + 1 })).not.toBeNull();
  });
  it("begrenzt auf 5 Fotos", () => {
    const files = Array.from({ length: 4 }, (_, i) => ({ ...ok, name: `${i}.jpg` }));
    const r = selectPhotos(3, files);
    expect(r.accepted).toHaveLength(2);
    expect(r.errors).toEqual(["Sie können höchstens 5 Fotos hinzufügen."]);
    expect(selectPhotos(0, files).errors).toEqual([]);
  });
});

describe("Anzeige", () => {
  it("formatiert Dauern", () => {
    expect(formatDuration(45)).toBe("45 Min.");
    expect(formatDuration(100)).toBe("1 Std. 40 Min.");
    expect(formatDuration(240)).toBe("4 Std.");
  });
});

describe("Zwischenstand: Termin und Kontakt", () => {
  it("übernimmt Termin und Kontaktdaten, verwirft ungültige Werte", () => {
    const ok = sanitizeState({
      version: 1,
      termin: "2026-11-25",
      contact: { name: "Max", email: "max@example.com", telefon: "0123456" },
    });
    expect(ok.termin).toBe("2026-11-25");
    expect(ok.contact).toEqual({ name: "Max", email: "max@example.com", telefon: "0123456" });
    const bad = sanitizeState({ version: 1, termin: "morgen", contact: "x" });
    expect(bad.termin).toBe("");
    expect(bad.contact).toEqual({ name: "", email: "", telefon: "" });
    // Alte Zwischenstände ohne diese Felder bleiben gültig.
    expect(sanitizeState({ version: 1 }).termin).toBe("");
  });
});
