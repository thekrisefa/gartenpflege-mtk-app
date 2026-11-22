"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { calcAuftrag } from "@/lib/booking/mapping";
import { formatDuration } from "@/lib/booking/format";
import { leistungenImAuftrag } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import { incompleteLeistungen } from "@/lib/booking/validation";
import type { CalendarDay } from "@/lib/orders/capacity";
import { formatDateLong, formatMonth, weekdayIndex } from "@/lib/orders/dates";
import { DbNotice } from "./DbNotice";
import { Callout, buttonPrimary, buttonSecondary } from "./ui";

type CalendarResponse =
  | { ok: true; today: string; days: CalendarDay[] }
  | { ok: false; reason: "no_database" | "invalid" | "error" };

/** Schritt 7: Terminwahl (FK 4.1 Schritt 7, FK 5). Der Kunde wählt nur den Tag. */
export function TerminPicker() {
  const { state, photos } = useBooking();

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
  return <CalendarSection minutes={calc.result.totalDurationMinutes} />;
}

function CalendarSection({ minutes }: { minutes: number }) {
  const router = useRouter();
  const { state, actions } = useBooking();
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; response: CalendarResponse } | null>(null);

  const key = `${minutes}:${attempt}`;
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/kalender?minuten=${encodeURIComponent(String(minutes))}`, { cache: "no-store" })
      .then((r) => r.json() as Promise<CalendarResponse>)
      .catch((): CalendarResponse => ({ ok: false, reason: "error" }))
      .then((response) => {
        if (!cancelled) setLoaded({ key, response });
      });
    return () => {
      cancelled = true;
    };
  }, [minutes, key]);

  const response = loaded?.key === key ? loaded.response : null;

  if (!response) {
    return (
      <p role="status" className="text-muted">
        Kalender wird geladen …
      </p>
    );
  }
  if (!response.ok) {
    if (response.reason === "no_database") return <DbNotice />;
    return (
      <div className="grid gap-4">
        <Callout tone="error">Der Kalender konnte nicht geladen werden. Bitte versuchen Sie es erneut.</Callout>
        <button type="button" className={buttonSecondary} onClick={() => setAttempt((a) => a + 1)}>
          Erneut versuchen
        </button>
      </div>
    );
  }

  const { days } = response;
  const anyFree = days.some((d) => d.selectable);
  // Ein gespeicherter Tag zählt nur, solange er noch wählbar ist.
  const selected = days.find((d) => d.date === state.termin && d.selectable)?.date ?? "";

  return (
    <div className="grid gap-5">
      <p>
        Wählen Sie den Tag für Ihren Auftrag. Die Gesamtdauer Ihres Auftrags beträgt{" "}
        <strong>{formatDuration(minutes)}</strong>. Die Uhrzeit plant unser Team.
      </p>

      {!anyFree ? (
        <Callout tone="warn">
          <p className="font-semibold">Aktuell ist kein Tag frei.</p>
          <p className="mt-1">
            Unser Team plant die Termine gerade. Bitte schauen Sie später noch einmal vorbei oder melden Sie sich bei uns.
          </p>
          <p className="mt-1">Kontakt: Wird vor dem Start ergänzt.</p>
        </Callout>
      ) : null}

      <Calendar days={days} selected={selected} onSelect={(date) => actions.setTermin(date)} />

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label="Legende">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block size-4 rounded border border-accent bg-accent-soft" />
          Grün: frei, wählbar
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block size-4 rounded border border-red-300 bg-red-50" />
          Rot: nicht verfügbar
        </li>
      </ul>

      <div aria-live="polite">
        {selected ? (
          <p data-testid="gewaehlter-tag" className="text-lg font-semibold">
            Gewählter Tag: {formatDateLong(selected)}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        className={buttonPrimary}
        disabled={!selected}
        onClick={() => router.push("/kontakt")}
      >
        Weiter zu den Kontaktdaten
      </button>
    </div>
  );
}

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function groupByMonth(days: CalendarDay[]): CalendarDay[][] {
  const groups: CalendarDay[][] = [];
  for (const day of days) {
    const last = groups[groups.length - 1];
    if (last && last[0].date.slice(0, 7) === day.date.slice(0, 7)) last.push(day);
    else groups.push([day]);
  }
  return groups;
}

function Calendar({
  days,
  selected,
  onSelect,
}: {
  days: CalendarDay[];
  selected: string;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="grid gap-5">
      {groupByMonth(days).map((month) => (
        <section key={month[0].date} aria-label={formatMonth(month[0].date)}>
          <h2 className="mb-2 text-lg font-bold">{formatMonth(month[0].date)}</h2>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS.map((w) => (
              <span key={w} aria-hidden="true" className="text-center text-xs font-semibold text-muted">
                {w}
              </span>
            ))}
            {Array.from({ length: weekdayIndex(month[0].date) }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {month.map((day) => {
              const isSelected = day.date === selected;
              const look = isSelected
                ? "border-accent bg-accent text-white ring-2 ring-accent ring-offset-2"
                : day.selectable
                  ? "border-accent bg-accent-soft text-accent-dark hover:bg-green-100"
                  : "border-red-300 bg-red-50 text-danger";
              return (
                <button
                  key={day.date}
                  type="button"
                  disabled={!day.selectable}
                  aria-pressed={day.selectable ? isSelected : undefined}
                  aria-label={`${formatDateLong(day.date)}, ${day.selectable ? "frei" : "nicht verfügbar"}`}
                  data-date={day.date}
                  data-selectable={day.selectable}
                  onClick={() => onSelect(day.date)}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-lg border text-base font-semibold disabled:cursor-not-allowed ${look}`}
                >
                  <span aria-hidden="true">{Number(day.date.slice(8))}</span>
                  <span aria-hidden="true" className="text-xs">
                    {day.selectable ? "✓" : "×"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
