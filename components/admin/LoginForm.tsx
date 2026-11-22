"use client";

import { useActionState } from "react";
import { loginAction, type ActionState } from "@/app/admin/actions";
import { Callout, Field, buttonPrimary, describedBy, inputClass } from "@/components/ui";

/** Anmeldung des Teams mit E-Mail und Passwort. Registrieren gibt es nicht. */
export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(loginAction, {});
  return (
    <form action={action} className="grid gap-4">
      {state.error ? <Callout tone="error">{state.error}</Callout> : null}
      <Field id="login-email" label="E-Mail-Adresse">
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className={inputClass}
          {...describedBy("login-email", false, Boolean(state.error))}
        />
      </Field>
      <Field id="login-password" label="Passwort">
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      <button type="submit" className={buttonPrimary} disabled={pending}>
        {pending ? "Anmelden …" : "Anmelden"}
      </button>
    </form>
  );
}
