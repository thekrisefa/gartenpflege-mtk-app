import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/env";

/**
 * Proxy nur für /admin: erneuert die Anmeldung (Cookies) und leitet nicht angemeldete Besucher
 * zur Anmeldung um. Das ist nur eine schnelle Vorprüfung; die eigentliche Berechtigung prüft
 * jede Admin-Seite und jede Aktion selbst (lib/auth.ts, requireAdmin).
 */
const OPEN_PATHS = ["/admin/login", "/admin/abmelden"];

export async function proxy(request: NextRequest) {
  const isOpen = OPEN_PATHS.includes(request.nextUrl.pathname);
  const toLogin = () => NextResponse.redirect(new URL("/admin/login", request.url));

  const config = getSupabasePublicConfig();
  if (!config) return isOpen ? NextResponse.next() : toLogin();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  // Prüft das Token und erneuert es bei Bedarf (schreibt dann neue Cookies).
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && !isOpen) return toLogin();
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
