"use server";

import { createSupabaseBookingRepository } from "@/lib/orders/supabase-repository";
import { submitBooking, type SubmitResult } from "@/lib/orders/submit";
import { createSecretClient } from "@/lib/supabase/admin";
import { DB_NOT_CONNECTED } from "@/lib/supabase/env";

/**
 * Absenden der Buchung. Läuft nur auf dem Server und nutzt den geheimen Schlüssel;
 * Kunden schreiben nie direkt in die Datenbank.
 */
export async function submitBookingAction(input: unknown): Promise<SubmitResult> {
  const client = createSecretClient();
  if (!client) {
    return { ok: false, code: "no_database", message: `${DB_NOT_CONNECTED}. Die Buchung ist gerade nicht möglich.` };
  }
  return submitBooking(createSupabaseBookingRepository(client), input);
}
