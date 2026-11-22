import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "./env";

/**
 * Client im Namen des angemeldeten Nutzers (Sitzung im Cookie). Es gilt Row Level Security,
 * also sehen nur Admins Daten. Gibt null zurück, wenn die Zugangsdaten fehlen.
 * Liest Cookies und muss daher unter <Suspense> oder in Actions/Route Handlern laufen.
 */
export async function createSessionClient(): Promise<SupabaseClient | null> {
  // Zuerst die Cookies lesen: Das macht den Aufruf immer zu einer Anfrage zur Laufzeit,
  // damit nie ein Ergebnis ohne Zugangsdaten schon beim Build in die Seite einfließt.
  const cookieStore = await cookies();
  const config = getSupabasePublicConfig();
  if (!config) return null;
  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) cookieStore.set(name, value, options);
        } catch {
          // In Server Components lassen sich keine Cookies setzen. Das übernimmt proxy.ts.
        }
      },
    },
  });
}
