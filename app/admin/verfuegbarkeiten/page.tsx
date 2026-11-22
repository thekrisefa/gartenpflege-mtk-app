import { Suspense } from "react";
import { AdminFrame, Loading } from "@/components/admin/AdminFrame";
import { NewWorkdayForm, WorkdayActions } from "@/components/admin/WorkdayForms";
import { Callout, Card } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { listWorkdays } from "@/lib/orders/admin";
import { addDays, berlinToday, formatDateLong } from "@/lib/orders/dates";
import { formatNumber } from "@/lib/pricing/money";

export default function Page() {
  return (
    <AdminFrame active="verfuegbarkeiten" title="Verfügbarkeiten">
      <Suspense fallback={<Loading />}>
        <Workdays />
      </Suspense>
    </AdminFrame>
  );
}

async function Workdays() {
  const { client } = await requireAdmin();
  const today = berlinToday();
  let days;
  try {
    days = await listWorkdays(client, today);
  } catch {
    return <Callout tone="error">Die Arbeitstage konnten nicht geladen werden. Wurde die Migration ausgeführt?</Callout>;
  }

  return (
    <>
      <Card>
        <h2 className="mb-3 text-xl font-bold">Arbeitstag anlegen</h2>
        <p className="mb-3 text-sm text-muted">
          Kunden können nur Tage buchen, die hier angelegt sind und noch genug freie Stunden haben. Gibst du ein Datum an, das
          es schon gibt, werden dessen Stunden geändert.
        </p>
        {/* ANNAHME: Kunden buchen ab morgen, deshalb beginnt die Datumsauswahl morgen. */}
        <NewWorkdayForm minDate={addDays(today, 1)} />
      </Card>

      <section aria-labelledby="kommende" className="grid gap-3">
        <h2 id="kommende" className="text-xl font-bold">
          Kommende Arbeitstage
        </h2>
        {days.length === 0 ? (
          <Callout>Noch keine Arbeitstage angelegt.</Callout>
        ) : (
          <ul className="grid gap-3" data-testid="arbeitstage">
            {days.map((d) => {
              const over = d.bookedHours > d.hours;
              return (
                <li key={d.date}>
                  <Card>
                    <p className="text-lg font-bold">{formatDateLong(d.date)}</p>
                    <p>
                      Verfügbar: {formatNumber(d.hours)} Std. · Gebucht: {formatNumber(d.bookedHours)} Std. · Frei:{" "}
                      {formatNumber(Math.max(0, Math.round((d.hours - d.bookedHours) * 100) / 100))} Std.
                    </p>
                    {over ? (
                      <p className="mt-1 text-sm font-medium text-danger">
                        Mehr gebucht als verfügbar. Bitte prüfen.
                      </p>
                    ) : null}
                    <WorkdayActions key={`${d.date}-${d.hours}`} date={d.date} hours={d.hours} bookedHours={d.bookedHours} />
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
