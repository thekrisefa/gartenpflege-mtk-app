import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AvailabilityDay,
  BookingLoad,
  BookingRepository,
  CreateOrderResult,
  NewOrder,
  NewOrderItem,
  OrderRow,
  OrderStatus,
} from "./types";

/** Umsetzung der Schnittstelle mit Supabase. Erwartet den Client mit dem geheimen Schlüssel. */
export function createSupabaseBookingRepository(client: SupabaseClient): BookingRepository {
  return {
    async listAvailability(from, to): Promise<AvailabilityDay[]> {
      const { data, error } = await client
        .from("availability")
        .select("work_date, hours")
        .gte("work_date", from)
        .lte("work_date", to);
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => ({ date: r.work_date as string, hours: Number(r.hours) }));
    },

    async listLoads(from, to): Promise<BookingLoad[]> {
      const { data, error } = await client
        .from("orders")
        .select("service_date, status, total_duration_minutes")
        .eq("status", "gebucht")
        .gte("service_date", from)
        .lte("service_date", to);
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => ({
        date: r.service_date as string,
        status: r.status as OrderStatus,
        durationMinutes: Number(r.total_duration_minutes),
      }));
    },

    async createOrder(order: NewOrder, items: NewOrderItem[]): Promise<CreateOrderResult> {
      const { data, error } = await client.rpc("create_booking", { p_order: order, p_items: items });
      if (error) {
        if (error.message.includes("capacity_exceeded")) return { ok: false, reason: "capacity_exceeded" };
        if (error.message.includes("no_availability")) return { ok: false, reason: "no_availability" };
        throw new Error(error.message);
      }
      return { ok: true, id: data as string };
    },
  };
}

/** Auftrag samt Positionen anhand der Id (für die Bestätigungsseite, Client mit geheimem Schlüssel). */
export async function fetchOrderById(client: SupabaseClient, id: string): Promise<OrderRow | null> {
  const { data, error } = await client
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .order("position", { referencedTable: "order_items", ascending: true })
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as OrderRow | null) ?? null;
}
