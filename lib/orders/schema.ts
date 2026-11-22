import { z } from "zod";
import { HOEHEN_STUFEN } from "../booking/options";

/**
 * Prüfung der Eingaben auf dem Server. Alles, was der Browser schickt, gilt als unzuverlässig.
 * Preis und Dauer gehören bewusst nicht dazu: Sie werden auf dem Server neu berechnet.
 */

const text = (max: number) => z.string().max(max);

const hoehe = z.enum(HOEHEN_STUFEN.map((s) => s.value) as [string, ...string[]]);

const heckeSchema = z.object({
  id: z.string().min(1).max(100),
  bezeichnung: text(100),
  laenge: text(20),
  hoehe,
  teile: z.array(z.enum(["oberseite", "vorderseite", "rueckseite"])).min(1).max(3),
  verwilderung: z.enum(["leicht", "mittel", "stark"]),
  starkerRueckschnitt: z.enum(["ja", "nein"]),
  erreichbarkeit: z.enum(["gut", "eingeschraenkt"]),
});

const rasenSchema = z.object({
  flaeche: text(20),
  zustand: z.enum(["normal", "verwildert"]),
});

const laubSchema = z.object({
  flaeche: text(20),
  menge: z.enum(["wenig", "viel"]),
});

const bereichSchema = z.object({
  id: z.string().min(1).max(100),
  untergrund: z.enum(["rasen", "pflaster", "lose_steine"]),
  form: z.enum(["flaeche", "kante"]),
  groesse: text(20),
  bewuchs: z.enum(["wenig", "viel"]),
});

export const INFOS_MAX = 2000;

const orderSchema = z.object({
  address: z.object({ strasse: text(200), plz: text(10), ort: text(100) }),
  hecken: z.array(heckeSchema).max(50),
  rasen: rasenSchema.nullable(),
  laub: laubSchema.nullable(),
  unkraut: z.array(bereichSchema).max(50),
  premium: z.boolean(),
  infos: text(INFOS_MAX),
});

/** Telefon: Ziffern mit +, Leerzeichen, Klammern, Bindestrich, Schrägstrich oder Punkt, mindestens 6 Ziffern. */
// ANNAHME: Das FK legt kein Telefonformat fest; geprüft wird nur, dass es nach einer Nummer aussieht.
export const PHONE_PATTERN = /^\+?[\d\s()/.-]{6,30}$/;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen ein.").max(100, "Der Name ist zu lang."),
  email: z
    .string()
    .trim()
    .max(254, "Die E-Mail-Adresse ist zu lang.")
    .pipe(z.email("Bitte geben Sie eine gültige E-Mail-Adresse ein.")),
  telefon: z
    .string()
    .trim()
    .regex(PHONE_PATTERN, "Bitte geben Sie eine gültige Telefonnummer ein.")
    .refine((v) => (v.match(/\d/g) ?? []).length >= 6, "Bitte geben Sie eine gültige Telefonnummer ein."),
});

export const CONSENT_MESSAGES = {
  costNotice: "Bitte bestätigen Sie den Hinweis zu möglichen Zusatzkosten.",
  termsAndWithdrawal: "Bitte stimmen Sie den AGB zu und bestätigen Sie die Kenntnisnahme der Widerrufsbelehrung.",
  earlyStart: "Bitte stimmen Sie dem Beginn der Arbeiten vor Ablauf der Widerrufsfrist zu.",
} as const;

const consentsSchema = z.object({
  costNotice: z.literal(true, { error: CONSENT_MESSAGES.costNotice }),
  termsAndWithdrawal: z.literal(true, { error: CONSENT_MESSAGES.termsAndWithdrawal }),
  earlyStart: z.literal(true, { error: CONSENT_MESSAGES.earlyStart }),
});

export const submitSchema = z.object({
  order: orderSchema,
  termin: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Bitte wählen Sie einen Tag."),
  contact: contactSchema,
  consents: consentsSchema,
});

export type SubmitInput = z.infer<typeof submitSchema>;

/** Meldungen je Feld, z. B. { "contact.email": "..." }. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in result)) result[key] = issue.message;
  }
  return result;
}
