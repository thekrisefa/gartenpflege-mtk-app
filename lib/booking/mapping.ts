import {
  PricingError,
  calculateAuftrag,
  calculateHeckenschnitt,
  calculateLaubbeseitigung,
  calculateRasenmaehen,
  calculateUnkrautentfernung,
} from "../pricing";
import type {
  AuftragInput,
  AuftragResult,
  HeckeInput,
  LaubInput,
  LeistungResult,
  RasenInput,
  UnkrautBereichInput,
} from "../pricing/types";
import { HOEHEN_STUFEN } from "./options";
import { parseDecimal } from "./parse";
import type { BereichDraft, BookingState, HeckeDraft, HoehenStufeId, LaubDraft, RasenDraft } from "./types";
import { validateBereich, validateHecke, validateLaub, validateRasen } from "./validation";

/** Höhenwert innerhalb der Stufe, mit dem die Preislogik rechnet. */
export function hoeheToMeters(stufe: HoehenStufeId): number {
  return HOEHEN_STUFEN.find((s) => s.value === stufe)!.hoeheM;
}

/** Formulardaten -> Eingabe der Preislogik; null, wenn Angaben fehlen oder ungültig sind. */
export function heckeToInput(d: HeckeDraft): HeckeInput | null {
  if (Object.keys(validateHecke(d, null)).length > 0) return null;
  const input: HeckeInput = {
    laengeM: parseDecimal(d.laenge)!,
    hoeheM: hoeheToMeters(d.hoehe as HoehenStufeId),
    teile: d.teile,
    verwilderung: d.verwilderung as HeckeInput["verwilderung"],
    starkerRueckschnitt: d.starkerRueckschnitt === "ja",
    erreichbarkeit: d.erreichbarkeit as HeckeInput["erreichbarkeit"],
  };
  const name = d.bezeichnung.trim();
  if (name) input.bezeichnung = name;
  return input;
}

export function rasenToInput(d: RasenDraft): RasenInput | null {
  if (Object.keys(validateRasen(d, null)).length > 0) return null;
  return { flaecheM2: parseDecimal(d.flaeche)!, zustand: d.zustand as RasenInput["zustand"] };
}

export function laubToInput(d: LaubDraft): LaubInput | null {
  if (Object.keys(validateLaub(d, null)).length > 0) return null;
  return { flaecheM2: parseDecimal(d.flaeche)!, menge: d.menge as LaubInput["menge"] };
}

export function bereichToInput(d: BereichDraft): UnkrautBereichInput | null {
  if (Object.keys(validateBereich(d, null)).length > 0) return null;
  return {
    untergrund: d.untergrund as UnkrautBereichInput["untergrund"],
    form: d.form as UnkrautBereichInput["form"],
    groesse: parseDecimal(d.groesse)!,
    bewuchs: d.bewuchs as UnkrautBereichInput["bewuchs"],
  };
}

function nonNull<T>(value: T | null): value is T {
  return value !== null;
}

/** Zwischenstand -> AuftragInput. Unvollständige Einträge werden ausgelassen. */
export function toAuftragInput(state: BookingState, premium: boolean = state.premium): AuftragInput {
  const input: AuftragInput = { premium };
  const hecken = state.hecken.map(heckeToInput).filter(nonNull);
  if (hecken.length > 0) input.hecken = hecken;
  const rasen = state.rasen ? rasenToInput(state.rasen) : null;
  if (rasen) input.rasen = rasen;
  const laub = state.laub ? laubToInput(state.laub) : null;
  if (laub) input.laub = laub;
  const unkraut = state.unkraut.map(bereichToInput).filter(nonNull);
  if (unkraut.length > 0) input.unkraut = unkraut;
  return input;
}

export type Calc<T> = { ok: true; result: T } | { ok: false; message: string };

/** Führt eine Berechnung der Preislogik aus und macht Fehler zu einer Meldung. */
export function tryCalc<T>(fn: () => T): Calc<T> {
  try {
    return { ok: true, result: fn() };
  } catch (error) {
    if (error instanceof PricingError) return { ok: false, message: error.message };
    throw error;
  }
}

export function calcAuftrag(state: BookingState, premium?: boolean): Calc<AuftragResult> {
  return tryCalc(() => calculateAuftrag(toAuftragInput(state, premium)));
}

export function calcHecken(hecken: readonly HeckeDraft[]): Calc<LeistungResult> | null {
  const inputs = hecken.map(heckeToInput).filter(nonNull);
  return inputs.length === 0 ? null : tryCalc(() => calculateHeckenschnitt(inputs));
}

export function calcBereiche(bereiche: readonly BereichDraft[]): Calc<LeistungResult> | null {
  const inputs = bereiche.map(bereichToInput).filter(nonNull);
  return inputs.length === 0 ? null : tryCalc(() => calculateUnkrautentfernung(inputs));
}

export function calcRasen(d: RasenDraft): Calc<LeistungResult> | null {
  const input = rasenToInput(d);
  return input ? tryCalc(() => calculateRasenmaehen(input)) : null;
}

export function calcLaub(d: LaubDraft): Calc<LeistungResult> | null {
  const input = laubToInput(d);
  return input ? tryCalc(() => calculateLaubbeseitigung(input)) : null;
}
