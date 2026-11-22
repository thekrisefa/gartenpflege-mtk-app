"use client";

import { useState, type FormEvent } from "react";
import { calcHecken, heckeToInput } from "@/lib/booking/mapping";
import {
  ERREICHBARKEIT_OPTIONS,
  HOEHEN_STUFEN,
  TEIL_OPTIONS,
  VERWILDERUNG_OPTIONS,
} from "@/lib/booking/options";
import type { HeckeDraft, PhotoEntry } from "@/lib/booking/types";
import { validateHecke, type HeckeField } from "@/lib/booking/validation";
import { PhotoPicker } from "./PhotoPicker";
import { PriceBox } from "./PriceBox";
import type { ItemFormProps } from "./MultiItemSection";
import {
  CheckboxList,
  Field,
  Group,
  RadioList,
  ReferenceChoice,
  buttonPrimary,
  buttonSecondary,
  describedBy,
  focusField,
  inputClass,
} from "./ui";

const FIELD_ORDER: HeckeField[] = [
  "laenge",
  "hoehe",
  "teile",
  "verwilderung",
  "starkerRueckschnitt",
  "erreichbarkeit",
  "fotos",
];

const YES_NO = [
  { value: "ja", label: "Ja" },
  { value: "nein", label: "Nein" },
] as const;

/** Eingaben für eine Hecke (FK 4.1.1, Tabelle 11). */
export function HeckeForm({ initial, initialPhotos, isNew, others, onSave, onCancel }: ItemFormProps<HeckeDraft>) {
  const [draft, setDraft] = useState<HeckeDraft>(initial);
  const [photos, setPhotos] = useState<PhotoEntry[]>(initialPhotos);
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateHecke(draft, photos.length);
  const shown = (f: HeckeField) => (showErrors ? errors[f] : undefined);
  const set = (patch: Partial<HeckeDraft>) => setDraft((d) => ({ ...d, ...patch }));

  // Live-Preis der ganzen Leistung inklusive dieser Hecke (nur über lib/pricing).
  const complete = heckeToInput(draft) !== null;
  const calc = calcHecken([...others, draft]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      setShowErrors(true);
      focusField(`hecke-${first}`);
      return;
    }
    onSave({ ...draft, bezeichnung: draft.bezeichnung.trim() }, photos);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6">
      <h2 className="text-2xl font-bold">{isNew ? "Hecke anlegen" : "Hecke bearbeiten"}</h2>

      <Field id="hecke-bezeichnung" label="Bezeichnung (optional)">
        <input
          id="hecke-bezeichnung"
          type="text"
          maxLength={100}
          placeholder="z. B. Hecke zur Straße"
          className={inputClass}
          value={draft.bezeichnung}
          onChange={(e) => set({ bezeichnung: e.target.value })}
        />
      </Field>

      <Field
        id="hecke-laenge"
        label="Länge in Metern"
        hint="Länge der Hecke in laufenden Metern, einmal an der Hecke entlang gemessen. Beispiel: 12"
        error={shown("laenge")}
      >
        <input
          id="hecke-laenge"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={inputClass}
          value={draft.laenge}
          onChange={(e) => set({ laenge: e.target.value })}
          {...describedBy("hecke-laenge", true, !!shown("laenge"))}
        />
      </Field>

      <Group id="hecke-hoehe" legend="Höhe" hint="Wählen Sie die Stufe, in der die Hecke hoch ist." error={shown("hoehe")}>
        <RadioList
          name="hecke-hoehe"
          options={HOEHEN_STUFEN}
          value={draft.hoehe}
          onChange={(hoehe) => set({ hoehe })}
        />
      </Group>

      <Group
        id="hecke-teile"
        legend="Zu schneidende Teile"
        hint="Eine Hecke hat drei Teile. Wählen Sie alle, die geschnitten werden sollen."
        error={shown("teile")}
      >
        <CheckboxList
          name="hecke-teile"
          options={TEIL_OPTIONS}
          values={draft.teile}
          onChange={(teile) => set({ teile })}
        />
      </Group>

      <Group
        id="hecke-verwilderung"
        legend="Verwilderung"
        hint="Vergleichen Sie mit den Bildern und wählen Sie die passende Stufe."
        error={shown("verwilderung")}
      >
        <ReferenceChoice
          name="hecke-verwilderung"
          referencePrefix="hecke.verwilderung"
          options={VERWILDERUNG_OPTIONS}
          value={draft.verwilderung}
          onChange={(verwilderung) => set({ verwilderung })}
        />
      </Group>

      <Group
        id="hecke-starkerRueckschnitt"
        legend="Starker Rückschnitt"
        // ANNAHME: Kurzer Hilfetext; die genaue fachliche Abgrenzung ist im FK noch offen.
        hint="Ja, wenn die Hecke deutlich kürzer geschnitten werden soll."
        error={shown("starkerRueckschnitt")}
      >
        <RadioList
          name="hecke-rueckschnitt"
          options={YES_NO}
          value={draft.starkerRueckschnitt}
          onChange={(starkerRueckschnitt) => set({ starkerRueckschnitt })}
        />
      </Group>

      <Group
        id="hecke-erreichbarkeit"
        legend="Erreichbarkeit"
        hint="Eingeschränkt heißt zum Beispiel: Die Hecke ist nur über Beete oder Treppen erreichbar oder liegt am Hang."
        error={shown("erreichbarkeit")}
      >
        <RadioList
          name="hecke-erreichbarkeit"
          options={ERREICHBARKEIT_OPTIONS}
          value={draft.erreichbarkeit}
          onChange={(erreichbarkeit) => set({ erreichbarkeit })}
        />
      </Group>

      <PhotoPicker
        id="hecke-fotos"
        legend="Fotos der Hecke"
        hint="Mindestens ein Foto, auf dem die ganze Hecke zu sehen ist."
        photos={photos}
        onChange={setPhotos}
        error={shown("fotos")}
      />

      <PriceBox
        title="Heckenschnitt gesamt"
        calc={calc}
        extra={
          !complete && calc !== null ? (
            <p className="mt-2 text-sm text-muted">Diese Hecke ist hier noch nicht eingerechnet, bis alle Angaben vollständig sind.</p>
          ) : null
        }
      />

      <div className="grid gap-3">
        <button type="submit" className={buttonPrimary}>
          Hecke speichern
        </button>
        <button type="button" className={buttonSecondary} onClick={() => onCancel(photos)}>
          Abbrechen
        </button>
      </div>
    </form>
  );
}
