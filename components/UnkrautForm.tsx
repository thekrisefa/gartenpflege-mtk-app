"use client";

import { useState, type FormEvent } from "react";
import { calcBereiche, bereichToInput } from "@/lib/booking/mapping";
import {
  BEWUCHS_OPTIONS,
  UNKRAUT_FORM_OPTIONS,
  UNTERGRUND_OPTIONS,
} from "@/lib/booking/options";
import type { BereichDraft, PhotoEntry } from "@/lib/booking/types";
import { validateBereich, type BereichField } from "@/lib/booking/validation";
import { PhotoPicker } from "./PhotoPicker";
import { PriceBox } from "./PriceBox";
import type { ItemFormProps } from "./MultiItemSection";
import {
  Field,
  Group,
  ReferenceChoice,
  buttonPrimary,
  buttonSecondary,
  describedBy,
  focusField,
  inputClass,
} from "./ui";

const FIELD_ORDER: BereichField[] = ["untergrund", "form", "groesse", "bewuchs", "fotos"];

/** Eingaben für einen Unkraut-Bereich (FK 4.1.4, Tabelle 14). */
export function UnkrautForm({ initial, initialPhotos, isNew, others, onSave, onCancel }: ItemFormProps<BereichDraft>) {
  const [draft, setDraft] = useState<BereichDraft>(initial);
  const [photos, setPhotos] = useState<PhotoEntry[]>(initialPhotos);
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateBereich(draft, photos.length);
  const shown = (f: BereichField) => (showErrors ? errors[f] : undefined);
  const set = (patch: Partial<BereichDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const complete = bereichToInput(draft) !== null;
  const calc = calcBereiche([...others, draft]);

  const isKante = draft.form === "kante";

  function submit(e: FormEvent) {
    e.preventDefault();
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      focusField(`unkraut-${first}`);
      return;
    }
    onSave(draft, photos);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <h2 className="text-2xl font-bold">{isNew ? "Bereich anlegen" : "Bereich bearbeiten"}</h2>

      <Group
        id="unkraut-untergrund"
        legend="Untergrund"
        hint="Worauf wächst das Unkraut?"
        error={shown("untergrund")}
      >
        <ReferenceChoice
          name="unkraut-untergrund"
          referencePrefix="unkraut.untergrund"
          options={UNTERGRUND_OPTIONS}
          value={draft.untergrund}
          onChange={(untergrund) => set({ untergrund })}
        />
      </Group>

      <Group id="unkraut-form" legend="Form" hint="Fläche oder schmale Kante, z. B. an einem Bordstein." error={shown("form")}>
        <ReferenceChoice
          name="unkraut-form"
          referencePrefix="unkraut.form"
          options={UNKRAUT_FORM_OPTIONS}
          value={draft.form}
          onChange={(form) => set({ form })}
        />
      </Group>

      <Field
        id="unkraut-groesse"
        label={isKante ? "Länge in Metern" : "Größe in m²"}
        hint={
          isKante
            ? "Länge der Kante in laufenden Metern. Beispiel: 8"
            : "Länge × Breite in Metern. Beispiel: 4 m × 5 m = 20 m²"
        }
        error={shown("groesse")}
      >
        <input
          id="unkraut-groesse"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={inputClass}
          value={draft.groesse}
          onChange={(e) => set({ groesse: e.target.value })}
          {...describedBy("unkraut-groesse", true, !!shown("groesse"))}
        />
      </Field>

      <Group
        id="unkraut-bewuchs"
        legend="Bewuchs"
        hint="Vergleichen Sie mit den Bildern und wählen Sie die passende Stufe."
        error={shown("bewuchs")}
      >
        <ReferenceChoice
          name="unkraut-bewuchs"
          referencePrefix="unkraut.bewuchs"
          options={BEWUCHS_OPTIONS}
          value={draft.bewuchs}
          onChange={(bewuchs) => set({ bewuchs })}
        />
      </Group>

      <PhotoPicker
        id="unkraut-fotos"
        legend="Fotos des Bereichs"
        hint="Mindestens ein Foto dieses Bereichs."
        photos={photos}
        onChange={setPhotos}
        error={shown("fotos")}
      />

      <PriceBox
        title="Unkrautentfernung gesamt"
        calc={calc}
        extra={
          !complete && calc !== null ? (
            <p className="mt-2 text-sm text-muted">Dieser Bereich ist hier noch nicht eingerechnet, bis alle Angaben vollständig sind.</p>
          ) : null
        }
      />

      <div className="grid gap-3">
        <button type="submit" className={buttonPrimary}>
          Bereich speichern
        </button>
        <button type="button" className={buttonSecondary} onClick={() => onCancel(photos)}>
          Abbrechen
        </button>
      </div>
    </form>
  );
}
