import { labelOf } from "../booking/options";
import {
  BEWUCHS_OPTIONS,
  ERREICHBARKEIT_OPTIONS,
  HOEHEN_STUFEN,
  LAUB_MENGE_OPTIONS,
  RASEN_ZUSTAND_OPTIONS,
  TEIL_OPTIONS,
  UNKRAUT_FORM_OPTIONS,
  UNTERGRUND_OPTIONS,
  VERWILDERUNG_OPTIONS,
} from "../booking/options";
import { formatNumber } from "../pricing/money";
import type { Leistungsart } from "../pricing/types";

/** Ein Block mit Angaben, z. B. eine Hecke: Titel und Zeilen aus Bezeichnung und Wert. */
export interface DetailBlock {
  title: string;
  rows: { label: string; value: string }[];
}

type Json = Record<string, unknown>;

function asRecord(value: unknown): Json {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : {};
}

function asList(value: unknown): Json[] {
  return Array.isArray(value) ? value.map(asRecord) : [];
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function opt<T extends string>(options: readonly { value: T; label: string }[], value: unknown): string {
  return labelOf(options, str(value) as T) || "–";
}

function amount(value: unknown, unit: string): string {
  const n = num(value);
  return n === null ? "–" : `${formatNumber(n)} ${unit}`;
}

/** Macht die gespeicherten Angaben einer Position lesbar (Admin-Detailseite, Bestätigung). */
export function describeItem(service: Leistungsart, details: unknown): DetailBlock[] {
  const d = asRecord(details);
  switch (service) {
    case "heckenschnitt":
      return asList(d.hecken).map((h, i) => ({
        title: str(h.label) ? `Hecke ${i + 1}: ${str(h.label)}` : `Hecke ${i + 1}`,
        rows: [
          { label: "Länge", value: amount(h.lengthM, "m") },
          { label: "Höhe", value: opt(HOEHEN_STUFEN, h.heightStep) },
          {
            label: "Zu schneidende Teile",
            value:
              (Array.isArray(h.parts) ? h.parts : []).map((p) => opt(TEIL_OPTIONS, p)).join(", ") || "–",
          },
          { label: "Verwilderung", value: opt(VERWILDERUNG_OPTIONS, h.overgrowth) },
          { label: "Starker Rückschnitt", value: h.heavyCut === true ? "Ja" : "Nein" },
          { label: "Erreichbarkeit", value: opt(ERREICHBARKEIT_OPTIONS, h.access) },
        ],
      }));
    case "rasenmaehen":
      return [
        {
          title: "Rasen",
          rows: [
            { label: "Fläche", value: amount(d.areaM2, "m²") },
            { label: "Zustand", value: opt(RASEN_ZUSTAND_OPTIONS, d.condition) },
          ],
        },
      ];
    case "laubbeseitigung":
      return [
        {
          title: "Schwerpunktfläche",
          rows: [
            { label: "Fläche", value: amount(d.areaM2, "m²") },
            { label: "Laubmenge", value: opt(LAUB_MENGE_OPTIONS, d.amount) },
          ],
        },
      ];
    case "unkrautentfernung":
      return asList(d.areas).map((b, i) => {
        const kante = str(b.shape) === "kante";
        return {
          title: `Bereich ${i + 1}`,
          rows: [
            { label: "Untergrund", value: opt(UNTERGRUND_OPTIONS, b.ground) },
            { label: "Form", value: opt(UNKRAUT_FORM_OPTIONS, b.shape) },
            { label: kante ? "Länge" : "Größe", value: amount(b.size, kante ? "m" : "m²") },
            { label: "Bewuchs", value: opt(BEWUCHS_OPTIONS, b.growth) },
          ],
        };
      });
  }
}
