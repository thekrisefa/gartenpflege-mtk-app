"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, isAdminEmail } from "@/lib/auth";
import { deleteWorkday, isAdminStatus, saveWorkday, setOrderStatus } from "@/lib/orders/admin";
import { parseWorkdayInput } from "@/lib/orders/workday";
import { revalidatePath } from "next/cache";
import { createSessionClient } from "@/lib/supabase/server";

export interface ActionState {
  ok?: boolean;
  error?: string;
  field?: "date" | "hours";
}

/** Anmeldung mit E-Mail und Passwort (Supabase Auth). Nicht eingetragene Nutzer werden sofort abgemeldet. */
export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z
    .object({ email: z.string().trim().min(3).max(254), password: z.string().min(1).max(200) })
    .safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Bitte gib E-Mail und Passwort ein." };

  const client = await createSessionClient();
  if (!client) return { error: "Datenbank nicht verbunden. Die Anmeldung ist gerade nicht möglich." };

  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { error: "E-Mail oder Passwort stimmt nicht." };
  if (!(await isAdminEmail(client, data.user.email))) {
    await client.auth.signOut();
    return { error: "Dieses Konto hat keinen Zugriff auf die Team-Ansicht." };
  }
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const client = await createSessionClient();
  await client?.auth.signOut();
  redirect("/admin/login");
}

const statusSchema = z.object({ id: z.uuid(), status: z.string() });

export async function updateStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = statusSchema.safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success || !isAdminStatus(parsed.data.status)) return { error: "Ungültiger Status." };
  try {
    const changed = await setOrderStatus(client, parsed.data.id, parsed.data.status);
    if (!changed) return { error: "Der Status konnte nicht geändert werden." };
  } catch {
    return { error: "Der Status konnte nicht geändert werden." };
  }
  revalidatePath("/admin");
  revalidatePath(`/admin/auftraege/${parsed.data.id}`);
  return { ok: true };
}

export async function saveWorkdayAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const parsed = parseWorkdayInput(String(formData.get("date") ?? ""), String(formData.get("hours") ?? ""));
  if (!parsed.ok) return { error: parsed.message, field: parsed.field };
  try {
    await saveWorkday(client, parsed.date, parsed.hours);
  } catch {
    return { error: "Der Arbeitstag konnte nicht gespeichert werden." };
  }
  revalidatePath("/admin/verfuegbarkeiten");
  return { ok: true };
}

export async function deleteWorkdayAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { client } = await requireAdmin();
  const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).safeParse(formData.get("date"));
  if (!date.success) return { error: "Ungültiges Datum." };
  try {
    await deleteWorkday(client, date.data);
  } catch {
    return { error: "Der Arbeitstag konnte nicht gelöscht werden." };
  }
  revalidatePath("/admin/verfuegbarkeiten");
  return { ok: true };
}
