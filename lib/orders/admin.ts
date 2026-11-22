import type { SupabaseClient } from "@supabase/supabase-js";
import { bookedHoursByDate } from "./capacity";
import { ADMIN_STATUSES, ORDER_STATUSES, type BookingLoad, type OrderRow, type OrderStatus } from "./types";

/** Datenzugriff der Admin-Ansicht. Alle Abfragen laufen im Namen des Admins unter Row Level Security. */

export type OrderFilter = OrderStatus | "alle";

export function parseStatusFilter(value: string | string[] | undefined): OrderFilter {
  const v = Array.isArray(value) ? value[0] : value;
  return (ORDER_STATUSES as readonly string[]).includes(v ?? "") ? (v as OrderStatus) : "alle";
}

export function isAdminStatus(value: string): value is (typeof ADMIN_STATUSES)[number] {
  return (ADMIN_STATUSES as readonly string[]).includes(value);
}

export interface OrderListItem {
  id: string;
  service_date: string;
  status: OrderStatus;
  contact_name: string;
  city: string;
  total_price_cents: number;
  total_duration_minutes: number;
  services: string[];
}

/** ANNAHME: Sortierung aufsteigend nach Termin (bei gleichem Tag nach Eingang). */
export async function listOrders(client: SupabaseClient, filter: OrderFilter): Promise<OrderListItem[]> {
  let query = client
    .from("orders")
    .select(
      "id, service_date, status, contact_name, city, total_price_cents, total_duration_minutes, created_at, order_items(service, position)",
    )
    .order("service_date", { ascending: true })
    .order("created_at", { ascending: true });
  if (filter !== "alle") query = query.eq("status", filter);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => {
    const items = ((r.order_items ?? []) as { service: string; position: number }[])
      .slice()
      .sort((a, b) => a.position - b.position);
    return {
      id: r.id as string,
      service_date: r.service_date as string,
      status: r.status as OrderStatus,
      contact_name: r.contact_name as string,
      city: r.city as string,
      total_price_cents: r.total_price_cents as number,
      total_duration_minutes: Number(r.total_duration_minutes),
      services: items.map((i) => i.service),
    };
  });
}

export async function getOrder(client: SupabaseClient, id: string): Promise<OrderRow | null> {
  const { data, error } = await client
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .order("position", { referencedTable: "order_items", ascending: true })
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as OrderRow | null) ?? null;
}

export async function setOrderStatus(client: SupabaseClient, id: string, status: OrderStatus): Promise<boolean> {
  const { data, error } = await client.from("orders").update({ status }).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  return (data ?? []).length === 1;
}

export interface Workday {
  date: string;
  hours: number;
  bookedHours: number;
}

/** Arbeitstage ab einem Datum mit den bereits gebuchten Stunden (Aufträge mit Status gebucht). */
export async function listWorkdays(client: SupabaseClient, fromDate: string): Promise<Workday[]> {
  const [days, orders] = await Promise.all([
    client.from("availability").select("work_date, hours").gte("work_date", fromDate).order("work_date"),
    client
      .from("orders")
      .select("service_date, status, total_duration_minutes")
      .eq("status", "gebucht")
      .gte("service_date", fromDate),
  ]);
  if (days.error) throw new Error(days.error.message);
  if (orders.error) throw new Error(orders.error.message);
  const loads: BookingLoad[] = (orders.data ?? []).map((o) => ({
    date: o.service_date as string,
    status: o.status as OrderStatus,
    durationMinutes: Number(o.total_duration_minutes),
  }));
  const booked = bookedHoursByDate(loads);
  return (days.data ?? []).map((d) => ({
    date: d.work_date as string,
    hours: Number(d.hours),
    bookedHours: booked.get(d.work_date as string) ?? 0,
  }));
}

/** Legt einen Arbeitstag an oder ändert die Stunden eines bestehenden. */
export async function saveWorkday(client: SupabaseClient, date: string, hours: number): Promise<void> {
  const { error } = await client.from("availability").upsert({ work_date: date, hours }, { onConflict: "work_date" });
  if (error) throw new Error(error.message);
}

export async function deleteWorkday(client: SupabaseClient, date: string): Promise<void> {
  const { error } = await client.from("availability").delete().eq("work_date", date);
  if (error) throw new Error(error.message);
}
