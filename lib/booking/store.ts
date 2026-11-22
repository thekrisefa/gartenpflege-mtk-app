"use client";

import { useSyncExternalStore } from "react";
import type { Leistungsart } from "../pricing/types";
import {
  defaultState,
  photoKeysOf,
  removeBereich,
  removeHecke,
  removeLeistung,
  upsertBereich,
  upsertHecke,
} from "./state";
import { clearState, loadState, saveState } from "./storage";
import type {
  Address,
  BereichDraft,
  BookingState,
  ContactDraft,
  HeckeDraft,
  LaubDraft,
  PhotoEntry,
  PhotoMap,
  RasenDraft,
} from "./types";

/**
 * Zustand der Buchung im Browser. Angaben werden bei jeder Änderung im localStorage
 * gesichert; Fotos liegen nur im Speicher (Upload folgt in Paket 6).
 */
export interface BookingSnapshot {
  /** false auf dem Server und beim ersten Rendern im Browser, solange nichts geladen ist. */
  hydrated: boolean;
  state: BookingState;
  photos: PhotoMap;
}

const SERVER_SNAPSHOT: BookingSnapshot = { hydrated: false, state: defaultState(), photos: {} };

let snapshot: BookingSnapshot = SERVER_SNAPSHOT;
let initialised = false;
const listeners = new Set<() => void>();

function init(): void {
  if (initialised || typeof window === "undefined") return;
  initialised = true;
  snapshot = { hydrated: true, state: loadState(), photos: {} };
}

function emit(): void {
  listeners.forEach((l) => l());
}

function getSnapshot(): BookingSnapshot {
  init();
  return snapshot;
}

function getServerSnapshot(): BookingSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function revoke(entries: readonly PhotoEntry[]): void {
  for (const e of entries) URL.revokeObjectURL(e.url);
}

function updateState(fn: (s: BookingState) => BookingState): void {
  init();
  const state = fn(snapshot.state);
  snapshot = { ...snapshot, state };
  saveState(state);
  emit();
}

/** Setzt die Fotos eines Eigentümers; nicht mehr benötigte Vorschauen werden freigegeben. */
function setPhotos(key: string, next: readonly PhotoEntry[]): void {
  init();
  const old = snapshot.photos[key] ?? [];
  revoke(old.filter((o) => !next.some((n) => n.id === o.id)));
  const photos = { ...snapshot.photos };
  if (next.length > 0) photos[key] = [...next];
  else delete photos[key];
  snapshot = { ...snapshot, photos };
  emit();
}

function dropPhotos(keys: readonly string[]): void {
  for (const key of keys) setPhotos(key, []);
}

export const bookingActions = {
  setAddress(address: Address): void {
    updateState((s) => ({ ...s, address }));
  },
  saveHecke(hecke: HeckeDraft, photos: readonly PhotoEntry[]): void {
    updateState((s) => upsertHecke(s, hecke));
    setPhotos(hecke.id, photos);
  },
  deleteHecke(id: string): void {
    updateState((s) => removeHecke(s, id));
    dropPhotos([id]);
  },
  saveBereich(bereich: BereichDraft, photos: readonly PhotoEntry[]): void {
    updateState((s) => upsertBereich(s, bereich));
    setPhotos(bereich.id, photos);
  },
  deleteBereich(id: string): void {
    updateState((s) => removeBereich(s, id));
    dropPhotos([id]);
  },
  saveRasen(rasen: RasenDraft, photos: readonly PhotoEntry[]): void {
    updateState((s) => ({ ...s, rasen }));
    setPhotos("rasen", photos);
  },
  saveLaub(laub: LaubDraft, photos: readonly PhotoEntry[]): void {
    updateState((s) => ({ ...s, laub }));
    setPhotos("laub", photos);
  },
  deleteLeistung(art: Leistungsart): void {
    init();
    const keys = photoKeysOf(snapshot.state, art);
    updateState((s) => removeLeistung(s, art));
    dropPhotos(keys);
  },
  setPremium(premium: boolean): void {
    updateState((s) => ({ ...s, premium }));
  },
  setInfos(infos: string): void {
    updateState((s) => ({ ...s, infos }));
  },
  setTermin(termin: string): void {
    updateState((s) => ({ ...s, termin }));
  },
  setContact(contact: ContactDraft): void {
    updateState((s) => ({ ...s, contact }));
  },
  /** Leert den Zwischenstand im Browser nach erfolgreichem Absenden (Angaben, Termin, Kontakt, Fotos). */
  reset(): void {
    init();
    for (const entries of Object.values(snapshot.photos)) revoke(entries);
    clearState();
    snapshot = { hydrated: true, state: defaultState(), photos: {} };
    emit();
  },
  /** Gibt Vorschauen von Fotos frei, die in einem abgebrochenen Formular neu hinzukamen. */
  discardUnsavedPhotos(key: string, local: readonly PhotoEntry[]): void {
    init();
    const stored = snapshot.photos[key] ?? [];
    revoke(local.filter((l) => !stored.some((s) => s.id === l.id)));
  },
};

export function useBooking(): BookingSnapshot & { actions: typeof bookingActions } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { ...snap, actions: bookingActions };
}
