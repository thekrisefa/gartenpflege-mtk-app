"use client";

import { useEffect } from "react";
import { bookingActions } from "@/lib/booking/store";

/** Leert nach erfolgreichem Absenden den Zwischenstand im Browser (Angaben, Termin, Kontakt, Fotos). */
export function ClearBooking() {
  useEffect(() => {
    bookingActions.reset();
  }, []);
  return null;
}
