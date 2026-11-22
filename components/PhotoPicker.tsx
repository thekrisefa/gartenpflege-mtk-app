"use client";

import { useState } from "react";
import { newId } from "@/lib/booking/state";
import { PHOTO_ACCEPT, PHOTO_MAX_COUNT, selectPhotos } from "@/lib/booking/photos";
import type { PhotoEntry } from "@/lib/booking/types";
import { buttonSecondary } from "./ui";

const pickClass = `${buttonSecondary} has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent cursor-pointer`;

function Thumb({ photo, onRemove }: { photo: PhotoEntry; onRemove: () => void }) {
  // HEIC lässt sich nicht in jedem Browser anzeigen; dann zeigen wir den Dateinamen.
  const [failed, setFailed] = useState(false);
  return (
    <li className="relative">
      {failed ? (
        <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-line bg-zinc-100 p-2 text-center text-xs text-muted break-all">
          {photo.file.name}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.url}
          alt={`Vorschau: ${photo.file.name}`}
          onError={() => setFailed(true)}
          className="aspect-square w-full rounded-lg border border-line object-cover"
        />
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Foto entfernen: ${photo.file.name}`}
        className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-danger bg-white px-2 text-sm font-semibold text-danger hover:bg-red-50"
      >
        Entfernen
      </button>
    </li>
  );
}

/** Fotoauswahl über Datei oder Kamera mit Vorschau. Fotos bleiben im Speicher des Browsers. */
export function PhotoPicker({
  id,
  legend,
  hint,
  photos,
  onChange,
  error,
}: {
  id: string;
  legend: string;
  hint?: string;
  photos: readonly PhotoEntry[];
  onChange: (next: PhotoEntry[]) => void;
  error?: string;
}) {
  const [messages, setMessages] = useState<string[]>([]);
  const full = photos.length >= PHOTO_MAX_COUNT;

  function add(files: FileList | null) {
    const list = files ? Array.from(files) : [];
    if (list.length === 0) return;
    const { accepted, errors } = selectPhotos(photos.length, list);
    setMessages(errors);
    if (accepted.length > 0) {
      const added = accepted.map((file) => ({ id: newId(), file, url: URL.createObjectURL(file) }));
      onChange([...photos, ...added]);
    }
  }

  const describedBy = [`${id}-hint`, error ? `${id}-error` : ""].filter(Boolean).join(" ");

  return (
    <fieldset id={id} aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
      <legend className="mb-1 text-base font-semibold">{legend}</legend>
      <p id={`${id}-hint`} className="mb-2 text-sm text-muted">
        {hint ? `${hint} ` : ""}Erlaubt: JPEG, PNG, HEIC, höchstens 10 MB je Foto, bis zu {PHOTO_MAX_COUNT} Fotos.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <label className={`${pickClass} ${full ? "pointer-events-none opacity-50" : ""}`}>
          Fotos auswählen
          <input
            type="file"
            accept={PHOTO_ACCEPT}
            multiple
            disabled={full}
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <label className={`${pickClass} ${full ? "pointer-events-none opacity-50" : ""}`}>
          Foto aufnehmen
          <input
            type="file"
            accept="image/*"
            capture="environment"
            disabled={full}
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {messages.length > 0 ? (
        <ul role="alert" className="mt-2 grid gap-1 text-sm font-medium text-danger">
          {messages.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      ) : null}

      {photos.length > 0 ? (
        <ul data-testid={`${id}-vorschau`} className="mt-3 grid grid-cols-3 gap-3">
          {photos.map((p) => (
            <Thumb
              key={p.id}
              photo={p}
              onRemove={() => {
                setMessages([]);
                onChange(photos.filter((x) => x.id !== p.id));
              }}
            />
          ))}
        </ul>
      ) : null}
    </fieldset>
  );
}
