"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { calcRasen } from "@/lib/booking/mapping";
import { RASEN_ZUSTAND_OPTIONS } from "@/lib/booking/options";
import { emptyRasen } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import type { PhotoEntry, RasenDraft } from "@/lib/booking/types";
import { validateRasen, type RasenField } from "@/lib/booking/validation";
import { PhotoPicker } from "./PhotoPicker";
import { PriceBox } from "./PriceBox";
import { Field, Group, ReferenceChoice, buttonPrimary, buttonSecondary, describedBy, focusField, inputClass } from "./ui";

const FIELD_ORDER: RasenField[] = ["flaeche", "zustand", "fotos"];

/** Eingaben für Rasenmähen (FK 4.1.2, Tabelle 12). */
export function RasenForm() {
  const router = useRouter();
  const { state, photos: stored, actions } = useBooking();
  const [existedOnMount] = useState(() => state.rasen !== null);
  const [draft, setDraft] = useState<RasenDraft>(() => state.rasen ?? emptyRasen());
  const [photos, setPhotos] = useState<PhotoEntry[]>(() => stored["rasen"] ?? []);
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateRasen(draft, photos.length);
  const shown = (f: RasenField) => (showErrors ? errors[f] : undefined);
  const set = (patch: Partial<RasenDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const next = existedOnMount ? "/uebersicht" : "/weitere";

  function submit(e: FormEvent) {
    e.preventDefault();
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      focusField(`rasen-${first}`);
      return;
    }
    actions.saveRasen(draft, photos);
    router.push(next);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <Field
        id="rasen-flaeche"
        label="Rasenfläche in m²"
        hint="Länge × Breite in Metern. Mehrere Teilflächen bitte zusammenzählen. Beispiel: 10 m × 15 m = 150 m²"
        error={shown("flaeche")}
      >
        <input
          id="rasen-flaeche"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={inputClass}
          value={draft.flaeche}
          onChange={(e) => set({ flaeche: e.target.value })}
          {...describedBy("rasen-flaeche", true, !!shown("flaeche"))}
        />
      </Field>

      <Group
        id="rasen-zustand"
        legend="Zustand des Rasens"
        hint="Vergleichen Sie mit den Bildern und wählen Sie die passende Stufe."
        error={shown("zustand")}
      >
        <ReferenceChoice
          name="rasen-zustand"
          referencePrefix="rasen.zustand"
          options={RASEN_ZUSTAND_OPTIONS}
          value={draft.zustand}
          onChange={(zustand) => set({ zustand })}
        />
      </Group>

      <PhotoPicker
        id="rasen-fotos"
        legend="Fotos der Rasenfläche"
        hint="Mindestens ein Foto der Rasenfläche."
        photos={photos}
        onChange={setPhotos}
        error={shown("fotos")}
      />

      <PriceBox title="Rasenmähen" calc={calcRasen(draft)} />

      <div className="grid gap-3">
        <button type="submit" className={buttonPrimary}>
          Speichern und weiter
        </button>
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => {
            actions.discardUnsavedPhotos("rasen", photos);
            router.push(existedOnMount ? "/uebersicht" : "/leistung");
          }}
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
