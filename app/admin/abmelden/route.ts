import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

/** Meldet nicht berechtigte Nutzer ab (Route Handler, weil nur hier Cookies gesetzt werden können). */
export async function GET(request: NextRequest) {
  const client = await createSessionClient();
  await client?.auth.signOut();
  return NextResponse.redirect(new URL("/admin/login?fehler=berechtigung", request.url));
}
