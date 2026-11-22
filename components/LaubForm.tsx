"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { calcLaub } from "@/lib/booking/mapping";
import { LAUB_MENGE_OPTIONS } from "@/lib/booking/options";
import { emptyLaub } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import type { LaubDraft, PhotoEntry } from "@/lib/booking/types";
import { validateLaub, type LaubField } from "@/lib/booking/validation";
import { PhotoPicker } from "./PhotoPicker";
import { PriceBox } from "./PriceBox";
import { Field, Group, ReferenceChoice, buttonPrimary, buttonSecondary, describedBy, focusField, inputClass } from "./ui";

const FIELD_ORDER: LaubField[] = ["flaeche", "menge", "fotos"];

/** Eingaben für Laubbeseitigung (FK 4.1.3, Tabelle 13). */
export function LaubForm() {
  const router = useRouter();
  const { state, photos: stored, actions } = useBooking();
  const [existedOnMount] = useState(() => state.laub !== null);
  const [draft, setDraft] = useState<LaubDraft>(() => state.laub ?? emptyLaub());
  const [photos, setPhotos] = useState<PhotoEntry[]>(() => stored["laub"] ?? []);
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateLaub(draft, photos.length);
  const shown = (f: LaubField) => (showErrors ? errors[f] : undefined);
  const set = (patch: Partial<LaubDraft>) => setDraft((d) => ({ ...d, ...patch }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      focusField(`laub-${first}`);
      return;
    }
    actions.saveLaub(draft, photos);
    router.push(existedOnMount ? "/uebersicht" : "/weitere");
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <Field
        id="laub-flaeche"
        label="Schwerpunktfläche in m²"
        hint="Die Fläche, auf der das meiste Laub liegt (Länge × Breite in Metern). Kleinere Bereiche außerhalb erledigt das Team mit. Beispiel: 15 m × 20 m = 300 m²"
        error={shown("flaeche")}
      >
        <input
          id="laub-flaeche"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={inputClass}
          value={draft.flaeche}
          onChange={(e) => set({ flaeche: e.target.value })}
          {...describedBy("laub-flaeche", true, !!shown("flaeche"))}
        />
      </Field>

      <Group
        id="laub-menge"
        legend="Laubmenge"
        hint="Vergleichen Sie mit den Bildern und wählen Sie die passende Stufe."
        error={shown("menge")}
      >
        <ReferenceChoice
          name="laub-menge"
          referencePrefix="laub.menge"
          options={LAUB_MENGE_OPTIONS}
          value={draft.menge}
          onChange={(menge) => set({ menge })}
        />
      </Group>

      <PhotoPicker
        id="laub-fotos"
        legend="Fotos der Fläche"
        hint="Mindestens ein Foto der Fläche mit dem Laub."
        photos={photos}
        onChange={setPhotos}
        error={shown("fotos")}
      />

      <PriceBox title="Laubbeseitigung" calc={calcLaub(draft)} />

      <div className="grid gap-3">
        <button type="submit" className={buttonPrimary}>
          Speichern und weiter
        </button>
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => {
            actions.discardUnsavedPhotos("laub", photos);
            router.push(existedOnMount ? "/uebersicht" : "/leistung");
          }}
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
}
