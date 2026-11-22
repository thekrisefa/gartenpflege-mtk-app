"use client";

import Link from "next/link";
import { LEISTUNGEN } from "@/lib/booking/options";
import { calcAuftrag } from "@/lib/booking/mapping";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { hasLeistung, leistungenImAuftrag } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import { LEISTUNG_NAMEN } from "@/lib/booking/options";
import { Callout, buttonPrimary, buttonSecondary } from "./ui";

/** Schritt 5: Weitere Leistung hinzufügen? (FK 4.1 Schritt 5) */
export function MoreServices() {
  const { state } = useBooking();
  const imAuftrag = leistungenImAuftrag(state);
  const calc = imAuftrag.length > 0 ? calcAuftrag(state, false) : null;
  const alleGewaehlt = LEISTUNGEN.every((l) => hasLeistung(state, l.art));

  return (
    <div className="grid gap-5">
      {calc?.ok ? (
        <section aria-label="Bisher im Auftrag" className="rounded-2xl border border-line bg-white p-4">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Bisher im Auftrag</h2>
          <ul className="grid gap-1">
            {calc.result.leistungen.map((l) => (
              <li key={l.leistung} className="flex justify-between gap-3 text-base">
                <span>{LEISTUNG_NAMEN[l.leistung]}</span>
                <span className="font-semibold">
                  {formatEuro(l.priceCents)}, {formatDuration(l.durationMinutes)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {alleGewaehlt ? <Callout>Alle Leistungen sind schon im Auftrag. Sie können sie in der Übersicht bearbeiten.</Callout> : null}

      <div className="grid gap-3">
        {alleGewaehlt ? (
          <button type="button" className={buttonSecondary} disabled>
            Ja, weitere Leistung
          </button>
        ) : (
          <Link href="/leistung" className={buttonSecondary}>
            Ja, weitere Leistung
          </Link>
        )}
        <Link href="/uebersicht" className={buttonPrimary}>
          Nein, weiter zur Übersicht
        </Link>
      </div>
    </div>
  );
}
