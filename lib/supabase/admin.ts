import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig, getSupabaseSecretKey } from "./env";

/**
 * Client mit dem geheimen Schlüssel: umgeht Row Level Security.
 * Nur für Server-Code (Server Actions, Route Handler, Server Components), die vorher selbst
 * alles geprüft haben. Das "server-only" oben lässt den Build scheitern, falls diese Datei
 * je in Browser-Code importiert wird.
 * Gibt null zurück, wenn die Zugangsdaten fehlen.
 */
export function createSecretClient(): SupabaseClient | null {
  const config = getSupabasePublicConfig();
  const secret = getSupabaseSecretKey();
  if (!config || !secret) return null;
  return createClient(config.url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
