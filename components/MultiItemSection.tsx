"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Calc } from "@/lib/booking/mapping";
import { useBooking } from "@/lib/booking/store";
import type { LeistungResult } from "@/lib/pricing/types";
import type { PhotoEntry } from "@/lib/booking/types";
import { PriceBox } from "./PriceBox";
import { Callout, buttonDanger, buttonPrimary, buttonQuiet, buttonSecondary } from "./ui";

export interface ItemFormProps<T> {
  initial: T;
  initialPhotos: PhotoEntry[];
  isNew: boolean;
  /** Die übrigen Einträge der Leistung (für den Live-Preis der ganzen Leistung). */
  others: T[];
  onSave: (item: T, photos: PhotoEntry[]) => void;
  onCancel: (photos: PhotoEntry[]) => void;
}

interface Props<T extends { id: string }> {
  /** Singular, z. B. "Hecke" oder "Bereich". */
  noun: string;
  addLabel: string;
  items: T[];
  createItem: () => T;
  summary: (item: T) => string;
  onSaveItem: (item: T, photos: PhotoEntry[]) => void;
  onDeleteItem: (id: string) => void;
  onDiscardPhotos: (id: string, photos: PhotoEntry[]) => void;
  totalTitle: string;
  totalCalc: Calc<LeistungResult> | null;
  renderForm: (props: ItemFormProps<T>) => ReactNode;
}

/**
 * Liste mit Anlegen, Bearbeiten und Löschen für Leistungen mit mehreren Einträgen
 * (Hecken, Unkraut-Bereiche). Ohne Einträge öffnet sich direkt das Formular.
 */
export function MultiItemSection<T extends { id: string }>({
  noun,
  addLabel,
  items,
  createItem,
  summary,
  onSaveItem,
  onDeleteItem,
  onDiscardPhotos,
  totalTitle,
  totalCalc,
  renderForm,
}: Props<T>) {
  const router = useRouter();
  const { photos } = useBooking();
  // ANNAHME: Wer eine schon angelegte Leistung bearbeitet, kehrt danach zur Übersicht zurück;
  // wer sie neu anlegt, kommt zu "Weitere Leistung hinzufügen?".
  const [existedOnMount] = useState(() => items.length > 0);
  const [fresh, setFresh] = useState(createItem);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const mode = editingId ?? (items.length === 0 ? "new" : null);

  if (mode !== null) {
    const isNew = mode === "new";
    const initial = isNew ? fresh : items.find((i) => i.id === mode);
    if (initial) {
      return (
        <div key={mode} className="grid gap-5">
          {renderForm({
            initial,
            initialPhotos: photos[initial.id] ?? [],
            isNew,
            others: items.filter((i) => i.id !== initial.id),
            onSave: (item, itemPhotos) => {
              onSaveItem(item, itemPhotos);
              if (isNew) setFresh(createItem());
              setEditingId(null);
            },
            onCancel: (local) => {
              onDiscardPhotos(initial.id, local);
              if (items.length === 0) router.push("/leistung");
              else setEditingId(null);
            },
          })}
        </div>
      );
    }
  }

  const missingPhotos = items.some((i) => (photos[i.id]?.length ?? 0) === 0);

  return (
    <div className="grid gap-5">
      <ul className="grid gap-3">
        {items.map((item, index) => {
          const noPhoto = (photos[item.id]?.length ?? 0) === 0;
          return (
            <li key={item.id} className="rounded-2xl border border-line bg-white p-4">
              <h2 className="text-lg font-bold">
                {noun} {index + 1}
              </h2>
              <p className="text-base text-muted">{summary(item)}</p>
              {noPhoto ? (
                <p className="mt-2 text-sm font-medium text-danger">
                  Foto fehlt. Bitte beim Bearbeiten erneut hinzufügen, Fotos werden nach dem Neuladen nicht gespeichert.
                </p>
              ) : null}
              {confirmId === item.id ? (
                <div className="mt-3 grid gap-2">
                  <p className="font-medium">{noun} wirklich löschen?</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      className={buttonDanger}
                      onClick={() => {
                        onDeleteItem(item.id);
                        setConfirmId(null);
                      }}
                    >
                      Ja, löschen
                    </button>
                    <button type="button" className={buttonSecondary} onClick={() => setConfirmId(null)}>
                      Abbrechen
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={buttonSecondary}
                    onClick={() => setEditingId(item.id)}
                    aria-label={`${noun} ${index + 1} bearbeiten`}
                  >
                    Bearbeiten
                  </button>
                  <button
                    type="button"
                    className={buttonQuiet}
                    onClick={() => setConfirmId(item.id)}
                    aria-label={`${noun} ${index + 1} löschen`}
                  >
                    Löschen
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <button type="button" className={buttonSecondary} onClick={() => setEditingId("new")}>
        {addLabel}
      </button>

      <PriceBox title={totalTitle} calc={totalCalc} totalLabel="Preis" />

      {missingPhotos ? <Callout tone="warn">Es fehlen Fotos. Ohne Fotos können Sie nicht weitergehen.</Callout> : null}

      <button
        type="button"
        className={buttonPrimary}
        disabled={missingPhotos}
        onClick={() => router.push(existedOnMount ? "/uebersicht" : "/weitere")}
      >
        Fertig, weiter
      </button>
    </div>
  );
}
