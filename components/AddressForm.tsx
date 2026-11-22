"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { OUT_OF_AREA_MESSAGE, isInServiceArea, isValidPlzFormat } from "@/config/service-area";
import { useBooking } from "@/lib/booking/store";
import { validateAddress, type AddressField } from "@/lib/booking/validation";
import { Callout, Field, buttonPrimary, describedBy, inputClass } from "./ui";

const ORDER: AddressField[] = ["strasse", "plz", "ort"];

/** Schritt 1: Adresse eingeben und das Einzugsgebiet prüfen (FK 4.1 Schritt 2). */
export function AddressForm() {
  const router = useRouter();
  const { state, actions } = useBooking();
  const { address } = state;
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateAddress(address);
  const plzComplete = isValidPlzFormat(address.plz);
  const outOfArea = plzComplete && !isInServiceArea(address.plz);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (outOfArea) return;
    const first = ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      document.getElementById(`adresse-${first}`)?.focus();
      return;
    }
    router.push("/leistung");
  }

  const shown = (f: AddressField) => (showErrors ? errors[f] : undefined);

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <Field id="adresse-strasse" label="Straße und Hausnummer" error={shown("strasse")}>
        <input
          id="adresse-strasse"
          type="text"
          autoComplete="address-line1"
          className={inputClass}
          value={address.strasse}
          onChange={(e) => actions.setAddress({ ...address, strasse: e.target.value })}
          {...describedBy("adresse-strasse", false, !!shown("strasse"))}
        />
      </Field>
      <div className="grid grid-cols-[8rem_1fr] gap-3">
        <Field id="adresse-plz" label="PLZ" error={shown("plz")}>
          <input
            id="adresse-plz"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            className={inputClass}
            value={address.plz}
            onChange={(e) => actions.setAddress({ ...address, plz: e.target.value })}
            {...describedBy("adresse-plz", false, !!shown("plz"))}
          />
        </Field>
        <Field id="adresse-ort" label="Ort" error={shown("ort")}>
          <input
            id="adresse-ort"
            type="text"
            autoComplete="address-level2"
            className={inputClass}
            value={address.ort}
            onChange={(e) => actions.setAddress({ ...address, ort: e.target.value })}
            {...describedBy("adresse-ort", false, !!shown("ort"))}
          />
        </Field>
      </div>

      <div aria-live="polite">{outOfArea ? <Callout tone="warn">{OUT_OF_AREA_MESSAGE}</Callout> : null}</div>

      <button type="submit" className={buttonPrimary} disabled={outOfArea}>
        Weiter zur Leistungsauswahl
      </button>
    </form>
  );
}
