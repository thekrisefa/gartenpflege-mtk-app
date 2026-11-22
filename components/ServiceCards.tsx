"use client";

import Link from "next/link";
import { LEISTUNGEN } from "@/lib/booking/options";
import { calcAuftrag } from "@/lib/booking/mapping";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { hasLeistung, leistungenImAuftrag } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import { Callout, buttonPrimary } from "./ui";

/** Schritt 3: Leistung wählen (FK 4.1 Schritt 3). */
export function ServiceCards() {
  const { state } = useBooking();
  const imAuftrag = leistungenImAuftrag(state);
  const calc = imAuftrag.length > 0 ? calcAuftrag(state, false) : null;

  return (
    <div className="grid gap-4">
      <ul className="grid gap-3">
        {LEISTUNGEN.map((l) => {
          const added = hasLeistung(state, l.art);
          const result = calc?.ok ? calc.result.leistungen.find((x) => x.leistung === l.art) : undefined;
          return (
            <li key={l.art}>
              <Link
                href={l.href}
                className="flex min-h-24 flex-col justify-center gap-1 rounded-2xl border-2 border-line bg-white p-4 hover:border-accent hover:bg-accent-soft"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-lg font-bold">{l.name}</span>
                  {added ? (
                    <span className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-white">
                      Im Auftrag
                    </span>
                  ) : null}
                </span>
                <span className="text-base text-muted">{l.beschreibung}</span>
                {added ? (
                  <span className="text-base font-semibold text-accent">
                    {result ? `${formatEuro(result.priceCents)}, ${formatDuration(result.durationMinutes)} · ` : ""}
                    Angaben bearbeiten
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
        <li>
          {/* Sichtbar, aber noch nicht bedienbar (Anfrage folgt in einem späteren Paket). */}
          <div
            aria-disabled="true"
            className="flex min-h-24 flex-col justify-center gap-1 rounded-2xl border-2 border-dashed border-line bg-zinc-100 p-4 text-zinc-600"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-lg font-bold">Sonstige Leistung anfragen</span>
              <span className="rounded-full border border-zinc-500 px-3 py-1 text-sm font-semibold">Bald verfügbar</span>
            </span>
            <span className="text-base">Alles, was nicht im Katalog steht. Sie erhalten ein Angebot vom Team.</span>
          </div>
        </li>
      </ul>

      {imAuftrag.length > 0 ? (
        <Link href="/uebersicht" className={buttonPrimary}>
          Weiter zur Übersicht
        </Link>
      ) : (
        <Callout>Wählen Sie eine Leistung, um Preis und Dauer zu sehen.</Callout>
      )}
    </div>
  );
}
