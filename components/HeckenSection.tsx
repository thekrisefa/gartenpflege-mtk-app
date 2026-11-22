"use client";

import { calcHecken } from "@/lib/booking/mapping";
import { HOEHEN_STUFEN, TEIL_OPTIONS, labelOf } from "@/lib/booking/options";
import { emptyHecke } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import type { HeckeDraft } from "@/lib/booking/types";
import { HeckeForm } from "./HeckeForm";
import { MultiItemSection } from "./MultiItemSection";

export function heckeSummary(h: HeckeDraft): string {
  const teile = h.teile.map((t) => labelOf(TEIL_OPTIONS, t)).join(", ");
  const parts = [
    h.bezeichnung.trim(),
    h.laenge ? `${h.laenge} m` : "",
    h.hoehe ? `Höhe ${labelOf(HOEHEN_STUFEN, h.hoehe)}` : "",
    teile,
  ].filter(Boolean);
  return parts.join(" · ");
}

export function HeckenSection() {
  const { state, actions } = useBooking();
  return (
    <MultiItemSection<HeckeDraft>
      noun="Hecke"
      addLabel="Weitere Hecke hinzufügen"
      items={state.hecken}
      createItem={emptyHecke}
      summary={heckeSummary}
      onSaveItem={(item, photos) => actions.saveHecke(item, photos)}
      onDeleteItem={actions.deleteHecke}
      onDiscardPhotos={(id, photos) => actions.discardUnsavedPhotos(id, photos)}
      totalTitle="Heckenschnitt gesamt"
      totalCalc={calcHecken(state.hecken)}
      renderForm={(props) => <HeckeForm {...props} />}
    />
  );
}
