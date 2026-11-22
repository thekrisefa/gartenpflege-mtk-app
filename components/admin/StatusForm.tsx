"use client";

import { useActionState } from "react";
import { updateStatusAction, type ActionState } from "@/app/admin/actions";
import { Callout, buttonPrimary, inputClass } from "@/components/ui";
import { ADMIN_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/orders/types";

/** Status eines Auftrags ändern (gebucht, verschoben, storniert, erledigt). */
export function StatusForm({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateStatusAction, {});
  // Ein Status außerhalb der vier (z. B. angefragt) bleibt sichtbar, ist aber nicht wählbar.
  const options: OrderStatus[] = (ADMIN_STATUSES as readonly OrderStatus[]).includes(status)
    ? [...ADMIN_STATUSES]
    : [status, ...ADMIN_STATUSES];
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="id" value={orderId} />
      <label htmlFor="status" className="text-base font-semibold">
        Status
      </label>
      <select id="status" name="status" defaultValue={status} className={inputClass}>
        {options.map((s) => (
          <option key={s} value={s} disabled={!(ADMIN_STATUSES as readonly string[]).includes(s)}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {state.error ? <Callout tone="error">{state.error}</Callout> : null}
      {state.ok ? <Callout>Status gespeichert.</Callout> : null}
      <button type="submit" className={buttonPrimary} disabled={pending}>
        {pending ? "Speichern …" : "Status speichern"}
      </button>
    </form>
  );
}
