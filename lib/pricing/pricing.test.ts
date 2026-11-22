import { describe, expect, it } from "vitest";
import {
  PricingError,
  calculateAuftrag,
  calculateHeckenschnitt,
  calculateLaubbeseitigung,
  calculateRasenmaehen,
  calculateUnkrautentfernung,
  formatEuro,
  type HeckeInput,
} from "./index";

const alleTeile = ["oberseite", "vorderseite", "rueckseite"] as const;

function hecke(overrides: Partial<HeckeInput> = {}): HeckeInput {
  return {
    laengeM: 12,
    hoeheM: 1.2,
    teile: alleTeile,
    verwilderung: "mittel",
    starkerRueckschnitt: false,
    erreichbarkeit: "gut",
    ...overrides,
  };
}

describe("Heckenschnitt", () => {
  it("12 m, 1,2 m hoch, alle Teile, mittel, gut erreichbar = 85,68 €", () => {
    const r = calculateHeckenschnitt([hecke()]);
    expect(r.priceCents).toBe(8568);
    expect(formatEuro(r.priceCents)).toBe("85,68 €");
    expect(r.steps.length).toBeGreaterThan(0);
  });

  it("11 m bis 1,5 m mit allen Teilen dauert 120 Min. (66 Min. aufgerundet)", () => {
    const r = calculateHeckenschnitt([hecke({ laengeM: 11, hoeheM: 1.5 })]);
    expect(r.durationMinutes).toBe(120);
  });

  it("nur Oberseite kostet und dauert ein Drittel", () => {
    const voll = calculateHeckenschnitt([hecke({ laengeM: 30, hoeheM: 1.2, verwilderung: "leicht" })]);
    const oben = calculateHeckenschnitt([
      hecke({ laengeM: 30, hoeheM: 1.2, verwilderung: "leicht", teile: ["oberseite"] }),
    ]);
    expect(oben.priceCents * 3).toBe(voll.priceCents);
    // 30 m: 180 Min. voll, 60 Min. nur Oberseite (beide bereits volle Stunden)
    expect(voll.durationMinutes).toBe(180);
    expect(oben.durationMinutes).toBe(60);
  });

  it("Dauer anteilig nach Teilen vor dem Aufrunden: 2 von 3 Teilen, 30 m = 120 Min.", () => {
    const r = calculateHeckenschnitt([hecke({ laengeM: 30, teile: ["oberseite", "vorderseite"] })]);
    expect(r.durationMinutes).toBe(120);
  });

  it("Mindestpreis gilt für die Summe aller Hecken", () => {
    // 2 × (3 m × 5 €) = 30 € -> 50 €
    const klein = hecke({ laengeM: 3, hoeheM: 0.5, verwilderung: "leicht" });
    expect(calculateHeckenschnitt([klein]).priceCents).toBe(5000);
    // 2 × (5 m × 5 €) = 50 € -> kein Mindestpreis nötig, einzeln wären es je 25 €
    const mittel = hecke({ laengeM: 5, hoeheM: 0.5, verwilderung: "leicht" });
    expect(calculateHeckenschnitt([mittel, mittel]).priceCents).toBe(5000);
    const gross = hecke({ laengeM: 10, hoeheM: 0.5, verwilderung: "leicht" });
    expect(calculateHeckenschnitt([gross, gross]).priceCents).toBe(10000);
  });

  it("Dauer mehrerer Hecken wird als Summe aufgerundet, nicht je Hecke", () => {
    // je 2 m bis 1,5 m: 12 Min. -> Summe 24 Min. -> 60 Min.
    const h = hecke({ laengeM: 2 });
    expect(calculateHeckenschnitt([h, h]).durationMinutes).toBe(60);
  });

  it("Aufschläge werden addiert: stark 20 % + Rückschnitt 10 % + eingeschränkt 10 %", () => {
    const r = calculateHeckenschnitt([
      hecke({ verwilderung: "stark", starkerRueckschnitt: true, erreichbarkeit: "eingeschraenkt" }),
    ]);
    // 12 × 7 € × 1,40 = 117,60 €
    expect(r.priceCents).toBe(11760);
  });

  it("Höhenstufen: Obergrenze gehört zur niedrigeren Stufe", () => {
    const preis = (hoeheM: number) =>
      calculateHeckenschnitt([hecke({ laengeM: 10, hoeheM, verwilderung: "leicht" })]).priceCents;
    expect(preis(0.8)).toBe(5000);
    expect(preis(0.81)).toBe(7000);
    expect(preis(2.0)).toBe(9000);
    expect(preis(3.5)).toBe(15000);
    expect(preis(3.51)).toBe(22000);
  });

  it("wirft verständliche Fehler bei ungültigen Eingaben", () => {
    expect(() => calculateHeckenschnitt([hecke({ laengeM: 0 })])).toThrow(PricingError);
    expect(() => calculateHeckenschnitt([hecke({ laengeM: 0 })])).toThrow("Länge der Hecke muss größer als 0");
    expect(() => calculateHeckenschnitt([hecke({ teile: [] })])).toThrow("mindestens einen Teil");
    expect(() => calculateHeckenschnitt([hecke({ hoeheM: -1 })])).toThrow("Höhe der Hecke");
    expect(() => calculateHeckenschnitt([hecke({ laengeM: Number.NaN })])).toThrow(PricingError);
    expect(() => calculateHeckenschnitt([])).toThrow("mindestens eine Hecke");
  });
});

describe("Rasenmähen", () => {
  it("100 m² = 90 €, 45 Min.", () => {
    const r = calculateRasenmaehen({ flaecheM2: 100, zustand: "normal" });
    expect(r.priceCents).toBe(9000);
    expect(r.durationMinutes).toBe(45);
  });

  it("125 m² = 105 € (linear interpoliert)", () => {
    expect(calculateRasenmaehen({ flaecheM2: 125, zustand: "normal" }).priceCents).toBe(10500);
  });

  it("unter 30 m² wie 30 m²", () => {
    const r = calculateRasenmaehen({ flaecheM2: 10, zustand: "normal" });
    expect(r.priceCents).toBe(5000);
    expect(r.durationMinutes).toBe(34);
  });

  it("1100 m² = 435 €, 195 Min.", () => {
    const r = calculateRasenmaehen({ flaecheM2: 1100, zustand: "normal" });
    expect(r.priceCents).toBe(43500);
    expect(r.durationMinutes).toBe(195);
  });

  it("verwildert: +15 % auf den Preis, Dauer unverändert", () => {
    const r = calculateRasenmaehen({ flaecheM2: 100, zustand: "verwildert" });
    expect(r.priceCents).toBe(10350);
    expect(r.durationMinutes).toBe(45);
  });

  it("wirft einen Fehler bei Fläche 0", () => {
    expect(() => calculateRasenmaehen({ flaecheM2: 0, zustand: "normal" })).toThrow("Rasenfläche");
  });
});

describe("Laubbeseitigung", () => {
  it("300 m² viel Laub = 150 €", () => {
    expect(calculateLaubbeseitigung({ flaecheM2: 300, menge: "viel" }).priceCents).toBe(15000);
  });

  it("100 m² wenig Laub = 30 €, also Mindestpreis 50 €", () => {
    const r = calculateLaubbeseitigung({ flaecheM2: 100, menge: "wenig" });
    expect(r.priceCents).toBe(5000);
    expect(r.durationMinutes).toBe(60);
  });

  it("Dauer: bis 100 m² 60 Min., je weitere angefangene 100 m² +30 Min.", () => {
    const dauer = (flaecheM2: number) =>
      calculateLaubbeseitigung({ flaecheM2, menge: "viel" }).durationMinutes;
    expect(dauer(50)).toBe(60);
    expect(dauer(100)).toBe(60);
    expect(dauer(101)).toBe(90);
    expect(dauer(200)).toBe(90);
    expect(dauer(201)).toBe(120);
  });

  it("wirft einen Fehler bei Fläche 0", () => {
    expect(() => calculateLaubbeseitigung({ flaecheM2: 0, menge: "viel" })).toThrow("Laubbeseitigung");
  });
});

describe("Unkrautentfernung", () => {
  it("Preis, Aufschlag und Dauer über mehrere Bereiche", () => {
    const r = calculateUnkrautentfernung([
      { untergrund: "pflaster", form: "flaeche", groesse: 20, bewuchs: "viel" }, // 20 × 3 € × 1,3 = 78 €
      { untergrund: "rasen", form: "kante", groesse: 10, bewuchs: "wenig" }, // 10 × 1,50 € = 15 €
    ]);
    expect(r.priceCents).toBe(9300);
    expect(r.durationMinutes).toBe(90); // 30 Einheiten -> 90 Min.
  });

  it("Mindestpreis gilt für alle Bereiche zusammen", () => {
    const klein = { untergrund: "lose_steine", form: "flaeche", groesse: 10, bewuchs: "wenig" } as const; // 25 €
    expect(calculateUnkrautentfernung([klein]).priceCents).toBe(5000);
    expect(calculateUnkrautentfernung([klein, klein]).priceCents).toBe(5000);
    expect(calculateUnkrautentfernung([klein, klein, klein]).priceCents).toBe(7500);
  });

  it("wirft Fehler bei leerer Liste oder Größe 0", () => {
    expect(() => calculateUnkrautentfernung([])).toThrow("mindestens einen Bereich");
    expect(() =>
      calculateUnkrautentfernung([{ untergrund: "rasen", form: "flaeche", groesse: 0, bewuchs: "wenig" }]),
    ).toThrow("Größe");
  });
});

describe("Auftrag", () => {
  it("Hecke berechnet 30 € (Mindestpreis 50 €) plus Rasen 120 € = 170 €", () => {
    const r = calculateAuftrag({
      hecken: [hecke({ laengeM: 6, hoeheM: 0.5, verwilderung: "leicht" })], // 6 × 5 € = 30 €
      rasen: { flaecheM2: 150, zustand: "normal" }, // 120 €
    });
    expect(r.leistungen.map((l) => l.priceCents)).toEqual([5000, 12000]);
    expect(r.totalPriceCents).toBe(17000);
    expect(r.premiumSurchargeCents).toBe(0);
  });

  it("Dauer ist die Summe der Leistungsdauern", () => {
    const r = calculateAuftrag({
      hecken: [hecke({ laengeM: 11, hoeheM: 1.5 })], // 120 Min.
      rasen: { flaecheM2: 100, zustand: "normal" }, // 45 Min.
      laub: { flaecheM2: 201, menge: "wenig" }, // 120 Min.
    });
    expect(r.totalDurationMinutes).toBe(285);
  });

  it("Premium: +20 % auf die Summe nach den Mindestpreisen", () => {
    const basis = calculateAuftrag({
      hecken: [hecke({ laengeM: 6, hoeheM: 0.5, verwilderung: "leicht" })],
      rasen: { flaecheM2: 150, zustand: "normal" },
    });
    const premium = calculateAuftrag({
      hecken: [hecke({ laengeM: 6, hoeheM: 0.5, verwilderung: "leicht" })],
      rasen: { flaecheM2: 150, zustand: "normal" },
      premium: true,
    });
    expect(premium.subtotalCents).toBe(17000);
    expect(premium.premiumSurchargeCents).toBe(3400);
    expect(premium.totalPriceCents).toBe(20400);
    expect(premium.totalDurationMinutes).toBe(basis.totalDurationMinutes);
  });

  it("wirft einen Fehler ohne Leistung", () => {
    expect(() => calculateAuftrag({})).toThrow("mindestens eine Leistung");
    expect(() => calculateAuftrag({ hecken: [], unkraut: [] })).toThrow(PricingError);
  });
});

describe("Formatierung", () => {
  it("formatEuro", () => {
    expect(formatEuro(0)).toBe("0,00 €");
    expect(formatEuro(5)).toBe("0,05 €");
    expect(formatEuro(123456)).toBe("1.234,56 €");
  });
});
