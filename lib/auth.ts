import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";

/** Steht die E-Mail in der Tabelle admins? Die Abfrage läuft unter Row Level Security (nur Admins sehen sie). */
export async function isAdminEmail(client: SupabaseClient, email: string | undefined): Promise<boolean> {
  if (!email) return false;
  const { data, error } = await client.from("admins").select("id").eq("email", email.toLowerCase()).maybeSingle();
  return !error && data !== null;
}

/**
 * Zugriffsschutz aller Admin-Seiten und -Aktionen (Data Access Layer). Prüft bei jedem Aufruf
 * serverseitig: angemeldet und in admins eingetragen. Sonst Umleitung (nicht berechtigte Nutzer
 * werden über /admin/abmelden abgemeldet). Der Rückgabe-Client arbeitet unter Row Level Security.
 */
export async function requireAdmin(): Promise<{ client: SupabaseClient; email: string }> {
  const client = await createSessionClient();
  if (!client) redirect("/admin/login");
  const { data, error } = await client.auth.getUser();
  const email = data.user?.email;
  if (error || !email) redirect("/admin/login");
  if (!(await isAdminEmail(client, email))) redirect("/admin/abmelden");
  return { client, email };
}
