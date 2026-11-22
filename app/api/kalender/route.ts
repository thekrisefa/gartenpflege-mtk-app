import type { NextRequest } from "next/server";
import { loadCalendar } from "@/lib/orders/calendar";
import { createSupabaseBookingRepository } from "@/lib/orders/supabase-repository";
import { createSecretClient } from "@/lib/supabase/admin";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Kalender für die Terminwahl: GET /api/kalender?minuten=240.
 * Liefert je Tag nur "wählbar ja/nein", keine Angaben zu Aufträgen oder Stunden.
 */
export async function GET(request: NextRequest) {
  const minutes = Number(request.nextUrl.searchParams.get("minuten"));
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 100_000) {
    return Response.json({ ok: false, reason: "invalid" }, { status: 400, headers: NO_STORE });
  }
  const client = createSecretClient();
  if (!client) return Response.json({ ok: false, reason: "no_database" }, { headers: NO_STORE });
  try {
    const data = await loadCalendar(createSupabaseBookingRepository(client), minutes);
    return Response.json({ ok: true, ...data }, { headers: NO_STORE });
  } catch (error) {
    console.error("Kalender laden fehlgeschlagen", error instanceof Error ? error.message : "unbekannter Fehler");
    return Response.json({ ok: false, reason: "error" }, { status: 500, headers: NO_STORE });
  }
}
