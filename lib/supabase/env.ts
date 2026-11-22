/**
 * Zugangsdaten zu Supabase (TK 6: Geheimnisse nur in Vercel und in .env.local).
 * Fehlen sie, läuft die App weiter; Seiten mit Datenbank zeigen dann den Hinweis
 * "Datenbank nicht verbunden" (siehe DB_NOT_CONNECTED).
 */

export const DB_NOT_CONNECTED = "Datenbank nicht verbunden";

export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
}

function clean(value: string | undefined): string | null {
  const text = value?.trim();
  return text ? text : null;
}

/** URL und veröffentlichbarer Schlüssel (für Anmeldung und Zugriff unter Row Level Security). */
export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const publishableKey = clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return url && publishableKey ? { url, publishableKey } : null;
}

/** Geheimer Schlüssel. Nur auf dem Server lesen, nie an den Browser weitergeben. */
export function getSupabaseSecretKey(): string | null {
  return clean(process.env.SUPABASE_SECRET_KEY);
}

/** Alle drei Variablen sind gesetzt. */
export function isDatabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null && getSupabaseSecretKey() !== null;
}
