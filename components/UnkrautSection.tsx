"use client";

import { calcBereiche } from "@/lib/booking/mapping";
import { UNKRAUT_FORM_OPTIONS, UNTERGRUND_OPTIONS, labelOf } from "@/lib/booking/options";
import { emptyBereich } from "@/lib/booking/state";
import { useBooking } from "@/lib/booking/store";
import type { BereichDraft } from "@/lib/booking/types";
import { MultiItemSection } from "./MultiItemSection";
import { UnkrautForm } from "./UnkrautForm";

export function bereichSummary(b: BereichDraft): string {
  const einheit = b.form === "kante" ? "lfd. m" : "m²";
  return [
    labelOf(UNTERGRUND_OPTIONS, b.untergrund),
    labelOf(UNKRAUT_FORM_OPTIONS, b.form),
    b.groesse ? `${b.groesse} ${einheit}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

export function UnkrautSection() {
  const { state, actions } = useBooking();
  return (
    <MultiItemSection<BereichDraft>
      noun="Bereich"
      addLabel="Weiteren Bereich hinzufügen"
      items={state.unkraut}
      createItem={emptyBereich}
      summary={bereichSummary}
      onSaveItem={(item, photos) => actions.saveBereich(item, photos)}
      onDeleteItem={actions.deleteBereich}
      onDiscardPhotos={(id, photos) => actions.discardUnsavedPhotos(id, photos)}
      totalTitle="Unkrautentfernung gesamt"
      totalCalc={calcBereiche(state.unkraut)}
      renderForm={(props) => <UnkrautForm {...props} />}
    />
  );
}
