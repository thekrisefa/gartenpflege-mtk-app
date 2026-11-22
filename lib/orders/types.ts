import type { Leistungsart } from "../pricing/types";

/** Status eines Auftrags (FK 12, Tabelle 18). */
export const ORDER_STATUSES = [
  "angefragt",
  "angebot_gesendet",
  "gebucht",
  "verschoben",
  "storniert",
  "erledigt",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Status, die das Team in Version 1 setzen kann. */
export const ADMIN_STATUSES = ["gebucht", "verschoben", "storniert", "erledigt"] as const satisfies readonly OrderStatus[];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  angefragt: "Angefragt",
  angebot_gesendet: "Angebot gesendet",
  gebucht: "Gebucht",
  verschoben: "Verschoben",
  storniert: "Storniert",
  erledigt: "Erledigt",
};

export const PAYMENT_LABELS: Record<string, string> = {
  offen: "Offen",
  hinterlegt: "Hinterlegt",
  bezahlt: "Bezahlt",
  erstattet: "Erstattet",
};

export type PackageId = "basis" | "premium";

export const PACKAGE_LABELS: Record<PackageId, string> = { basis: "Basis", premium: "Premium" };

/** Neuer Auftrag, Spalten wie in supabase/migrations/0001_init.sql. */
export interface NewOrder {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  street: string;
  postal_code: string;
  city: string;
  package: PackageId;
  /** "JJJJ-MM-TT" */
  service_date: string;
  team_notes: string;
  premium_surcharge_cents: number;
  total_price_cents: number;
  total_duration_minutes: number;
  consents_accepted_at: string;
}

/** Neue Position (eine Leistungsart; mehrere Hecken bzw. Bereiche stehen als Liste in details). */
export interface NewOrderItem {
  position: number;
  service: Leistungsart;
  details: Record<string, unknown>;
  price_cents: number;
  duration_minutes: number;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  position: number;
  service: Leistungsart;
  details: Record<string, unknown>;
  price_cents: number;
  duration_minutes: number;
}

export interface OrderRow extends NewOrder {
  id: string;
  created_at: string;
  updated_at: string;
  status: OrderStatus;
  payment_status: string;
  order_items?: OrderItemRow[];
}

/** Ein Arbeitstag. */
export interface AvailabilityDay {
  /** "JJJJ-MM-TT" */
  date: string;
  hours: number;
}

/** Belegung eines Tages durch einen Auftrag. */
export interface BookingLoad {
  date: string;
  status: OrderStatus;
  durationMinutes: number;
}

export type CreateOrderResult =
  | { ok: true; id: string }
  | { ok: false; reason: "capacity_exceeded" | "no_availability" | "error" };

/**
 * Kleine Schnittstelle zur Datenbank für den Buchungsablauf. Die echte Umsetzung nutzt Supabase
 * (supabase-repository.ts), die Tests ersetzen sie durch eine Version im Speicher.
 */
export interface BookingRepository {
  listAvailability(from: string, to: string): Promise<AvailabilityDay[]>;
  listLoads(from: string, to: string): Promise<BookingLoad[]>;
  /** Legt Auftrag und Positionen in einem Schritt an und prüft dabei die Kapazität erneut. */
  createOrder(order: NewOrder, items: NewOrderItem[]): Promise<CreateOrderResult>;
}
