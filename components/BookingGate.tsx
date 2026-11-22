"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBooking } from "@/lib/booking/store";
import { isAddressAccepted } from "@/lib/booking/validation";
import { Callout, buttonPrimary } from "./ui";

/**
 * Wartet, bis der Zwischenstand aus dem Browser geladen ist, und verlangt
 * (außer auf der Startseite) eine gültige Adresse im Einzugsgebiet.
 */
export function BookingGate({ children }: { children: ReactNode }) {
  const { hydrated, state } = useBooking();
  // Mit Cache Components bleiben besuchte Seiten verdeckt erhalten. Die Formulare lesen ihren
  // Anfangszustand beim Einblenden aus dem Zwischenstand, daher starten sie bei jedem neuen
  // Aufruf frisch (Vor und Zurück im Browser stellt den alten Stand weiter her).
  const { bfcacheId } = useRouter();
  if (!hydrated) {
    return (
      <p role="status" className="text-muted">
        Wird geladen …
      </p>
    );
  }
  if (!isAddressAccepted(state.address)) {
    return (
      <div className="grid gap-4">
        <Callout tone="warn">Bitte geben Sie zuerst Ihre Adresse ein, damit wir prüfen können, ob wir bei Ihnen arbeiten.</Callout>
        <Link href="/" className={buttonPrimary}>
          Zur Adresseingabe
        </Link>
      </div>
    );
  }
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
