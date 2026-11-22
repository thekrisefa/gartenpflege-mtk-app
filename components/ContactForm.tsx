"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitBookingAction } from "@/app/(buchung)/kontakt/actions";
import { calcAuftrag } from "@/lib/booking/mapping";
import { leistungenImAuftrag } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import type { BookingState } from "@/lib/booking/types";
import { incompleteLeistungen } from "@/lib/booking/validation";
import { LEISTUNG_NAMEN } from "@/lib/booking/options";
import { CONSENT_MESSAGES, contactSchema, fieldErrorsOf } from "@/lib/orders/schema";
import { Callout, Field, buttonPrimary, buttonSecondary, describedBy, focusField, inputClass } from "./ui";
import { OrderSummary } from "./OrderSummary";

type Errors = Record<string, string>;

interface Consents {
  costNotice: boolean;
  termsAndWithdrawal: boolean;
  earlyStart: boolean;
}

/** Nur die Angaben zum Auftrag; Preis und Dauer berechnet der Server neu. */
function orderPart(state: BookingState) {
  const { address, hecken, rasen, laub, unkraut, premium, infos } = state;
  return { address, hecken, rasen, laub, unkraut, premium, infos };
}

/** Schritte 8 bis 11: Gastdaten, Bestätigungen, Absenden (FK 4.1, FK 7.1, FK 11). */
export function ContactForm() {
  const router = useRouter();
  const { state, photos, actions } = useBooking();
  const [consents, setConsents] = useState<Consents>({ costNotice: false, termsAndWithdrawal: false, earlyStart: false });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<{ message: string; dateProblem: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (leistungenImAuftrag(state).length === 0) {
    return (
      <div className="grid gap-4">
        <Callout>Ihr Auftrag ist noch leer. Wählen Sie mindestens eine Leistung aus.</Callout>
        <Link href="/leistung" className={buttonPrimary}>
          Leistung wählen
        </Link>
      </div>
    );
  }
  const calc = calcAuftrag(state);
  const incomplete = incompleteLeistungen(state, (key) => photos[key]?.length ?? 0);
  if (!calc.ok || incomplete.length > 0) {
    return (
      <div className="grid gap-4">
        <Callout tone="warn">
          In Ihrem Auftrag fehlen Angaben oder Fotos. Bitte ergänzen Sie diese in der Übersicht, dann geht es weiter.
        </Callout>
        <Link href="/uebersicht" className={buttonPrimary}>
          Zur Übersicht
        </Link>
      </div>
    );
  }
  if (!state.termin) {
    return (
      <div className="grid gap-4">
        <Callout>Bitte wählen Sie zuerst einen Tag für Ihren Auftrag.</Callout>
        <Link href="/termin" className={buttonPrimary}>
          Zur Terminwahl
        </Link>
      </div>
    );
  }

  const result = calc.result;
  const contact = state.contact;
  const shown = (key: string) => errors[key];

  function setContactField(field: keyof typeof contact, value: string) {
    actions.setContact({ ...contact, [field]: value });
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting || done) return;
    setFormError(null);

    const found: Errors = {};
    const parsed = contactSchema.safeParse(contact);
    if (!parsed.success) {
      for (const [k, v] of Object.entries(fieldErrorsOf(parsed.error))) found[`contact.${k}`] = v;
    }
    for (const key of Object.keys(CONSENT_MESSAGES) as (keyof Consents)[]) {
      if (!consents[key]) found[`consents.${key}`] = CONSENT_MESSAGES[key];
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      focusField(`kontakt-${first.replace(".", "-")}`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitBookingAction({
        order: orderPart(state),
        termin: state.termin,
        contact: parsed.data,
        consents,
      });
      if (response.ok) {
        setDone(true);
        router.push(`/bestaetigung/${response.orderId}`);
        return;
      }
      setErrors(response.fieldErrors ?? {});
      setFormError({ message: response.message, dateProblem: response.code === "date_unavailable" });
    } catch {
      setFormError({ message: "Die Verbindung ist fehlgeschlagen. Bitte versuchen Sie es erneut.", dateProblem: false });
    }
    setSubmitting(false);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <section aria-labelledby="k-auftrag" className="grid gap-3">
        <h2 id="k-auftrag" className="text-xl font-bold">
          Ihr Auftrag
        </h2>
        <OrderSummary
          items={result.leistungen.map((l) => ({
            name: LEISTUNG_NAMEN[l.leistung],
            priceCents: l.priceCents,
            durationMinutes: l.durationMinutes,
          }))}
          packageId={state.premium ? "premium" : "basis"}
          premiumSurchargeCents={result.premiumSurchargeCents}
          totalPriceCents={result.totalPriceCents}
          totalDurationMinutes={result.totalDurationMinutes}
          date={state.termin}
          address={state.address}
          teamNotes={state.infos.trim()}
        />
        <div className="grid grid-cols-2 gap-2">
          <Link href="/" className={buttonSecondary}>
            Adresse ändern
          </Link>
          <Link href="/termin" className={buttonSecondary}>
            Tag ändern
          </Link>
        </div>
      </section>

      <section aria-labelledby="k-kontakt" className="grid gap-4">
        <h2 id="k-kontakt" className="text-xl font-bold">
          Ihre Kontaktdaten
        </h2>
        <p className="text-sm text-muted">Sie buchen als Gast, ein Kundenkonto brauchen Sie nicht.</p>
        <Field id="kontakt-contact-name" label="Name" error={shown("contact.name")}>
          <input
            id="kontakt-contact-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            className={inputClass}
            value={contact.name}
            onChange={(e) => setContactField("name", e.target.value)}
            {...describedBy("kontakt-contact-name", false, Boolean(shown("contact.name")))}
          />
        </Field>
        <Field id="kontakt-contact-email" label="E-Mail-Adresse" error={shown("contact.email")}>
          <input
            id="kontakt-contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            className={inputClass}
            value={contact.email}
            onChange={(e) => setContactField("email", e.target.value)}
            {...describedBy("kontakt-contact-email", false, Boolean(shown("contact.email")))}
          />
        </Field>
        <Field id="kontakt-contact-telefon" label="Telefonnummer" error={shown("contact.telefon")}>
          <input
            id="kontakt-contact-telefon"
            name="telefon"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={30}
            className={inputClass}
            value={contact.telefon}
            onChange={(e) => setContactField("telefon", e.target.value)}
            {...describedBy("kontakt-contact-telefon", false, Boolean(shown("contact.telefon")))}
          />
        </Field>
      </section>

      <section aria-labelledby="k-bestaetigen" className="grid gap-3">
        <h2 id="k-bestaetigen" className="text-xl font-bold">
          Bestätigen
        </h2>
        <Callout tone="warn">
          Bei falschen Angaben, zum Beispiel zu Größe, Zustand oder Erreichbarkeit, können Zusatzkosten anfallen.
        </Callout>
        <Consent
          id="kontakt-consents-costNotice"
          checked={consents.costNotice}
          onChange={(v) => setConsents((c) => ({ ...c, costNotice: v }))}
          error={shown("consents.costNotice")}
        >
          Ich habe den Hinweis zu möglichen Zusatzkosten bei falschen Angaben gelesen.
        </Consent>
        <Consent
          id="kontakt-consents-termsAndWithdrawal"
          checked={consents.termsAndWithdrawal}
          onChange={(v) => setConsents((c) => ({ ...c, termsAndWithdrawal: v }))}
          error={shown("consents.termsAndWithdrawal")}
        >
          Ich stimme den{" "}
          <Link href="/agb" target="_blank" rel="noopener" className="font-semibold text-accent underline">
            AGB
          </Link>{" "}
          zu und habe die{" "}
          <Link href="/widerruf" target="_blank" rel="noopener" className="font-semibold text-accent underline">
            Widerrufsbelehrung
          </Link>{" "}
          zur Kenntnis genommen.
        </Consent>
        <Consent
          id="kontakt-consents-earlyStart"
          checked={consents.earlyStart}
          onChange={(v) => setConsents((c) => ({ ...c, earlyStart: v }))}
          error={shown("consents.earlyStart")}
        >
          Ich bin damit einverstanden, dass die Arbeiten vor Ablauf der Widerrufsfrist beginnen. Mir ist bekannt, dass mein
          Widerrufsrecht nach vollständiger Ausführung erlischt.
        </Consent>
      </section>

      <Callout>In der Testphase erfolgt die Bezahlung nach der Ausführung.</Callout>

      {formError ? (
        <div className="grid gap-3">
          <Callout tone="error">{formError.message}</Callout>
          {formError.dateProblem ? (
            <Link href="/termin" className={buttonSecondary}>
              Anderen Tag wählen
            </Link>
          ) : null}
        </div>
      ) : null}

      <button type="submit" className={buttonPrimary} disabled={submitting || done}>
        {submitting || done ? "Wird gesendet …" : "Verbindlich buchen"}
      </button>
    </form>
  );
}

function Consent({
  id,
  checked,
  onChange,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-400 bg-white px-4 py-3 text-base has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-5 shrink-0 accent-accent"
          {...describedBy(id, false, Boolean(error))}
        />
        <span>{children}</span>
      </label>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
