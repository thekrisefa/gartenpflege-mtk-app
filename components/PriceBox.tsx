import type { ReactNode } from "react";
import type { Calc } from "@/lib/booking/mapping";
import { formatDuration, formatEuro } from "@/lib/booking/format";

interface Priced {
  priceCents: number;
  durationMinutes: number;
  steps: string[];
}

/** Preis und Dauer live, mit aufklappbaren Rechenschritten (aus lib/pricing). */
export function PriceBox({
  title,
  calc,
  emptyText = "Sobald alle Angaben vollständig sind, sehen Sie hier Preis und Dauer.",
  totalLabel = "Preis",
  extra,
}: {
  title: string;
  calc: Calc<Priced> | null;
  emptyText?: string;
  totalLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <section aria-label={title} className="rounded-2xl border-2 border-accent bg-accent-soft p-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-accent">{title}</h2>
      <div aria-live="polite" className="mt-2">
        {calc === null ? (
          <p className="text-base text-muted">{emptyText}</p>
        ) : !calc.ok ? (
          <p className="text-base font-medium text-danger">{calc.message}</p>
        ) : (
          <dl className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-sm text-muted">{totalLabel}</dt>
              <dd data-testid="price" className="text-2xl font-bold">
                {formatEuro(calc.result.priceCents)}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Dauer</dt>
              <dd data-testid="duration" className="text-2xl font-bold">
                {formatDuration(calc.result.durationMinutes)}
              </dd>
            </div>
          </dl>
        )}
      </div>
      {extra}
      {calc?.ok ? <Steps steps={calc.result.steps} /> : null}
    </section>
  );
}

export function Steps({ steps }: { steps: readonly string[] }) {
  return (
    <details className="mt-3">
      <summary className="flex min-h-12 cursor-pointer items-center text-base font-semibold text-accent">
        Rechenschritte anzeigen
      </summary>
      <ul className="mt-1 grid gap-1 rounded-lg bg-white p-3 text-sm text-ink">
        {steps.map((s, i) => (
          <li key={i} className="whitespace-pre-wrap">
            {s}
          </li>
        ))}
      </ul>
    </details>
  );
}
