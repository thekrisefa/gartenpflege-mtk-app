"use client";

import { useActionState, useState } from "react";
import { deleteWorkdayAction, saveWorkdayAction, type ActionState } from "@/app/admin/actions";
import { Callout, Field, buttonDanger, buttonPrimary, buttonQuiet, buttonSecondary, describedBy, inputClass } from "@/components/ui";
import { formatNumber } from "@/lib/pricing/money";

/** Neuen Arbeitstag anlegen (oder die Stunden eines vorhandenen Tages ändern, wenn das Datum schon existiert). */
export function NewWorkdayForm({ minDate }: { minDate: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveWorkdayAction, {});
  return (
    <form action={action} className="grid gap-4">
      <Field id="wd-date" label="Datum" error={state.field === "date" ? state.error : undefined}>
        <input
          id="wd-date"
          name="date"
          type="date"
          required
          min={minDate}
          className={inputClass}
          {...describedBy("wd-date", false, state.field === "date")}
        />
      </Field>
      <Field
        id="wd-hours"
        label="Verfügbare Stunden"
        hint="Zum Beispiel 8 oder 7,5."
        error={state.field === "hours" ? state.error : undefined}
      >
        <input
          id="wd-hours"
          name="hours"
          type="text"
          inputMode="decimal"
          required
          className={inputClass}
          {...describedBy("wd-hours", true, state.field === "hours")}
        />
      </Field>
      {state.error && !state.field ? <Callout tone="error">{state.error}</Callout> : null}
      {state.ok ? <Callout>Arbeitstag gespeichert.</Callout> : null}
      <button type="submit" className={buttonPrimary} disabled={pending}>
        {pending ? "Speichern …" : "Arbeitstag speichern"}
      </button>
    </form>
  );
}

/** Aktionen je Arbeitstag: Stunden ändern, löschen (mit Rückfrage). */
export function WorkdayActions({ date, hours, bookedHours }: { date: string; hours: number; bookedHours: number }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // Die Seite setzt diese Komponente über key zurück, sobald sich die Stunden geändert haben.
  const [saveState, saveAction, saving] = useActionState<ActionState, FormData>(saveWorkdayAction, {});
  const [deleteState, deleteAction, deleting] = useActionState<ActionState, FormData>(deleteWorkdayAction, {});
  const id = `wd-${date}`;

  return (
    <div className="mt-3 grid gap-3">
      {editing ? (
        <form action={saveAction} className="grid gap-3">
          <input type="hidden" name="date" value={date} />
          <Field id={`${id}-hours`} label="Verfügbare Stunden" error={saveState.error}>
            <input
              id={`${id}-hours`}
              name="hours"
              type="text"
              inputMode="decimal"
              defaultValue={formatNumber(hours)}
              className={inputClass}
              {...describedBy(`${id}-hours`, false, Boolean(saveState.error))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" className={buttonPrimary} disabled={saving}>
              Speichern
            </button>
            <button type="button" className={buttonSecondary} onClick={() => setEditing(false)}>
              Abbrechen
            </button>
          </div>
        </form>
      ) : confirming ? (
        <form action={deleteAction} className="grid gap-2">
          <input type="hidden" name="date" value={date} />
          <p className="font-medium">
            Arbeitstag wirklich löschen?
            {bookedHours > 0 ? ` Es sind schon ${formatNumber(bookedHours)} Std. gebucht; die Aufträge bleiben bestehen.` : ""}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" className={buttonDanger} disabled={deleting}>
              Ja, löschen
            </button>
            <button type="button" className={buttonSecondary} onClick={() => setConfirming(false)}>
              Abbrechen
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={buttonSecondary} onClick={() => setEditing(true)}>
            Ändern
          </button>
          <button type="button" className={buttonQuiet} onClick={() => setConfirming(true)}>
            Löschen
          </button>
        </div>
      )}
      {deleteState.error ? <Callout tone="error">{deleteState.error}</Callout> : null}
    </div>
  );
}
