"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { calcAuftrag } from "@/lib/booking/mapping";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { LEISTUNGEN, LEISTUNG_NAMEN } from "@/lib/booking/options";
import { leistungenImAuftrag } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import { incompleteLeistungen } from "@/lib/booking/validation";
import type { Leistungsart } from "@/lib/pricing/types";
import { PriceBox, Steps } from "./PriceBox";
import { Callout, Field, buttonDanger, buttonPrimary, buttonQuiet, buttonSecondary, inputClass } from "./ui";

const INFOS_MAX = 2000;

/** Schritt 6: Übersicht mit Paketwahl und Infos für das Team (FK 4.1 Schritt 6, FK 3.3). */
export function Overview() {
  const router = useRouter();
  const { state, photos, actions } = useBooking();
  const [confirmArt, setConfirmArt] = useState<Leistungsart | null>(null);

  const imAuftrag = leistungenImAuftrag(state);
  if (imAuftrag.length === 0) {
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
  const basis = calcAuftrag(state, false);
  const premium = calcAuftrag(state, true);
  const incomplete = incompleteLeistungen(state, (key) => photos[key]?.length ?? 0);
  const canContinue = calc.ok && incomplete.length === 0;

  const basisPrice = basis.ok ? basis.result.totalPriceCents : null;
  const premiumSurcharge = premium.ok ? premium.result.premiumSurchargeCents : null;
  const premiumTotal = premium.ok ? premium.result.totalPriceCents : null;

  return (
    <div className="grid gap-6">
      <section aria-labelledby="ueb-leistungen" className="grid gap-3">
        <h2 id="ueb-leistungen" className="text-xl font-bold">
          Ihre Leistungen
        </h2>
        <ul className="grid gap-3">
          {imAuftrag.map((art) => {
            const result = calc.ok ? calc.result.leistungen.find((l) => l.leistung === art) : undefined;
            const info = LEISTUNGEN.find((l) => l.art === art)!;
            return (
              <li key={art} data-testid={`leistung-${art}`} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-bold">{LEISTUNG_NAMEN[art]}</h3>
                  {result ? (
                    <p className="text-right">
                      <span data-testid="leistung-preis" className="text-lg font-bold">
                        {formatEuro(result.priceCents)}
                      </span>
                      <span className="block text-sm text-muted">{formatDuration(result.durationMinutes)}</span>
                    </p>
                  ) : null}
                </div>
                {incomplete.includes(art) ? (
                  <p className="mt-2 text-sm font-medium text-danger">
                    Angaben oder Fotos fehlen. Bitte bearbeiten Sie die Leistung. Fotos werden nach dem Neuladen der Seite nicht
                    gespeichert.
                  </p>
                ) : null}
                {result ? <Steps steps={result.steps} /> : null}
                {confirmArt === art ? (
                  <div className="mt-3 grid gap-2">
                    <p className="font-medium">{LEISTUNG_NAMEN[art]} wirklich entfernen?</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className={buttonDanger}
                        onClick={() => {
                          actions.deleteLeistung(art);
                          setConfirmArt(null);
                        }}
                      >
                        Ja, entfernen
                      </button>
                      <button type="button" className={buttonSecondary} onClick={() => setConfirmArt(null)}>
                        Abbrechen
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link href={info.href} className={buttonSecondary} aria-label={`${LEISTUNG_NAMEN[art]} bearbeiten`}>
                      Bearbeiten
                    </Link>
                    <button
                      type="button"
                      className={buttonQuiet}
                      onClick={() => setConfirmArt(art)}
                      aria-label={`${LEISTUNG_NAMEN[art]} entfernen`}
                    >
                      Entfernen
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {imAuftrag.length < LEISTUNGEN.length ? (
          <Link href="/leistung" className={buttonSecondary}>
            Weitere Leistung hinzufügen
          </Link>
        ) : null}
      </section>

      <fieldset className="grid gap-3">
        <legend className="mb-1 text-xl font-bold">Paket</legend>
        <p className="text-sm text-muted">Sie wählen einmal für den ganzen Auftrag.</p>
        <PackageOption
          checked={!state.premium}
          onSelect={() => actions.setPremium(false)}
          title="Basis"
          text="Die Leistungen selbst. Grünschnitt, Laub und Abfall bleiben bei Ihnen."
          price={basisPrice !== null ? `Gesamtpreis ${formatEuro(basisPrice)}` : undefined}
        />
        <PackageOption
          checked={state.premium}
          onSelect={() => actions.setPremium(true)}
          title="Premium"
          text="Das Team entfernt und entsorgt zusätzlich alles vollständig, gegen Aufpreis."
          price={
            premiumSurcharge !== null && premiumTotal !== null
              ? `Aufpreis +${formatEuro(premiumSurcharge)}, Gesamtpreis ${formatEuro(premiumTotal)}`
              : undefined
          }
        />
      </fieldset>

      <Field
        id="infos"
        label="Infos für das Team (optional)"
        hint="Zum Beispiel zu Zugang und Gartentor."
      >
        <textarea
          id="infos"
          rows={4}
          maxLength={INFOS_MAX}
          className={inputClass}
          value={state.infos}
          onChange={(e) => actions.setInfos(e.target.value)}
          aria-describedby="infos-hint"
        />
      </Field>

      <PriceBox
        title="Gesamt"
        totalLabel="Gesamtpreis"
        calc={
          calc.ok
            ? {
                ok: true,
                result: {
                  priceCents: calc.result.totalPriceCents,
                  durationMinutes: calc.result.totalDurationMinutes,
                  steps: calc.result.steps,
                },
              }
            : calc
        }
        extra={<p className="mt-2 text-sm text-muted">Gesamtdauer: Summe aller Leistungen.</p>}
      />

      {incomplete.length > 0 ? (
        <Callout tone="warn">Bitte ergänzen Sie zuerst die fehlenden Angaben oder Fotos, dann geht es weiter.</Callout>
      ) : null}

      <button
        type="button"
        className={buttonPrimary}
        disabled={!canContinue}
        onClick={() => router.push("/termin")}
      >
        Weiter zum Termin
      </button>
    </div>
  );
}

function PackageOption({
  checked,
  onSelect,
  title,
  text,
  price,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  text: string;
  price?: string;
}) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-2xl border-2 border-line bg-white p-4 has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
      <input type="radio" name="paket" checked={checked} onChange={onSelect} className="mt-1 size-5 shrink-0 accent-accent" />
      <span className="grid gap-1">
        <span className="text-lg font-bold">{title}</span>
        <span className="text-base">{text}</span>
        {price ? <span className="text-base font-semibold text-accent">{price}</span> : null}
      </span>
    </label>
  );
}
