import type { ReactNode } from "react";
import { BackLink } from "./ui";

const STEPS = ["Adresse", "Leistungen", "Übersicht", "Termin", "Kontakt"] as const;

/** Fortschrittsanzeige der Buchungsschritte (Adresse, Leistungen, Übersicht, Termin, Kontakt). */
function Progress({ step }: { step: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <nav aria-label="Fortschritt" className="mb-2">
      <p className="sr-only">
        Schritt {step} von {STEPS.length}: {STEPS[step - 1]}
      </p>
      <ol className="grid grid-cols-5 gap-1.5">
        {STEPS.map((label, i) => {
          const nr = i + 1;
          const state = nr < step ? "done" : nr === step ? "current" : "todo";
          return (
            <li key={label} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
              <div className={`h-1.5 rounded-full ${state === "todo" ? "bg-line" : "bg-accent"}`} />
              <p
                className={`mt-1 truncate text-xs sm:text-sm ${
                  state === "current" ? "font-bold text-accent" : "text-muted"
                }`}
              >
                {nr}. {label}
              </p>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Rahmen aller Buchungsseiten: Kopf, Fortschritt, Zurück-Link, Inhalt. */
export function Shell({
  step,
  back,
  children,
}: {
  /** Ohne Angabe keine Fortschrittsanzeige (z. B. Bestätigung, Rechtstexte). */
  step?: 1 | 2 | 3 | 4 | 5;
  back?: { href: string; label?: string };
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-16 pt-4">
      <p className="mb-3 text-sm font-bold tracking-wide text-accent">Gartenpflege MTK</p>
      {step ? <Progress step={step} /> : null}
      <div className="mb-1 min-h-12">{back ? <BackLink href={back.href}>{back.label}</BackLink> : null}</div>
      <main className="flex flex-1 flex-col gap-5">{children}</main>
    </div>
  );
}
