import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

/**
 * Prüft die Migration gegen eine echte PostgreSQL-Datenbank (PGlite, im Speicher): läuft mehrfach,
 * legt Aufträge atomar mit Kapazitätsprüfung an und schützt die Tabellen per Row Level Security.
 * Die Rollen und auth.jwt() von Supabase werden hier nachgebildet.
 */

const MIGRATION = readFileSync(path.join(__dirname, "migrations", "0001_init.sql"), "utf8");

const SUPABASE_STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create function auth.jwt() returns jsonb language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  grant execute on function auth.jwt() to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`;

let db: PGlite;

/** Führt SQL als Supabase-Rolle aus; email setzt die Anmeldung (JWT) des Nutzers. */
async function as<T = Record<string, unknown>>(role: string, email: string | null, sql: string, params: unknown[] = []) {
  await db.exec(`set role ${role}`);
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [email ? JSON.stringify({ email }) : ""]);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role");
  }
}

const order = (date: string, minutes: number) => ({
  contact_name: "Max Muster",
  contact_email: "max@example.com",
  contact_phone: "0123456",
  street: "Hauptstraße 1",
  postal_code: "65760",
  city: "Eschborn",
  package: "basis",
  service_date: date,
  team_notes: "",
  premium_surcharge_cents: 0,
  total_price_cents: 10000,
  total_duration_minutes: minutes,
  consents_accepted_at: "2026-11-22T10:00:00Z",
});
const items = [
  { position: 1, service: "rasenmaehen", details: { areaM2: 100 }, price_cents: 10000, duration_minutes: 120 },
];
const book = (date: string, minutes: number) =>
  as<{ create_booking: string }>("service_role", null, "select public.create_booking($1::jsonb, $2::jsonb)", [
    JSON.stringify(order(date, minutes)),
    JSON.stringify(items),
  ]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  await db.exec(MIGRATION);
  await db.exec(MIGRATION); // idempotent: zweites Ausführen darf nicht scheitern
  await db.exec(`
    insert into public.admins (email) values ('team@example.com');
    insert into public.availability (work_date, hours) values ('2026-11-25', 8), ('2026-11-26', 2);
  `);
}, 60_000);

describe("Migration 0001_init", () => {
  it("läuft ein drittes Mal ohne Fehler und legt keine doppelten Policies an", async () => {
    await db.exec(MIGRATION);
    const policies = await db.query(`select count(*)::int as n from pg_policies where schemaname = 'public'`);
    expect((policies.rows[0] as { n: number }).n).toBe(9);
  });

  it("aktiviert Row Level Security auf allen Tabellen", async () => {
    const rows = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'`,
    );
    expect(rows.rows.map((r) => r.relname).sort()).toEqual(["admins", "availability", "order_items", "orders", "photos"]);
    expect(rows.rows.every((r) => r.relrowsecurity)).toBe(true);
  });

  it("legt Auftrag und Positionen mit Standardstatus an", async () => {
    const [{ create_booking: id }] = await book("2026-11-25", 240);
    const o = await as("service_role", null, "select status, payment_status from public.orders where id = $1", [id]);
    expect(o).toEqual([{ status: "gebucht", payment_status: "offen" }]);
    const i = await as("service_role", null, "select service, position from public.order_items where order_id = $1", [id]);
    expect(i).toEqual([{ service: "rasenmaehen", position: 1 }]);
  });

  it("überbucht nie und meldet fehlende Arbeitstage", async () => {
    await book("2026-11-25", 240); // 480 von 480 Minuten
    await expect(book("2026-11-25", 1)).rejects.toThrow(/capacity_exceeded/);
    await expect(book("2026-11-26", 121)).rejects.toThrow(/capacity_exceeded/); // 2 Std. = 120 Min.
    await expect(book("2026-12-01", 10)).rejects.toThrow(/no_availability/);
    const count = await as<{ n: number }>("service_role", null, "select count(*)::int as n from public.orders");
    expect(count[0].n).toBe(2); // der Fehlversuch hat nichts angelegt
  });

  it("zählt stornierte Aufträge nicht als belegt", async () => {
    await db.exec(`update public.orders set status = 'storniert' where service_date = '2026-11-25'`);
    await expect(book("2026-11-25", 480)).resolves.toHaveLength(1);
    await db.exec(`update public.orders set status = 'gebucht' where service_date = '2026-11-25'`);
  });

  it("lässt Kunden (anon) nichts lesen, schreiben oder anlegen", async () => {
    await expect(as("anon", null, "select * from public.orders")).rejects.toThrow(/permission denied/);
    await expect(as("anon", null, "select * from public.availability")).rejects.toThrow(/permission denied/);
    await expect(
      as("anon", null, `insert into public.availability (work_date, hours) values ('2026-12-01', 8)`),
    ).rejects.toThrow(/permission denied/);
    await expect(
      as("anon", null, "select public.create_booking($1::jsonb, $2::jsonb)", [JSON.stringify(order("2026-11-26", 10)), JSON.stringify(items)]),
    ).rejects.toThrow(/permission denied/);
  });

  it("lässt angemeldete Nutzer ohne Eintrag in admins nichts sehen oder ändern", async () => {
    expect(await as("authenticated", "fremd@example.com", "select * from public.orders")).toEqual([]);
    expect(await as("authenticated", "fremd@example.com", "select * from public.order_items")).toEqual([]);
    expect(await as("authenticated", "fremd@example.com", "select * from public.availability")).toEqual([]);
    expect(await as("authenticated", "fremd@example.com", "select * from public.admins")).toEqual([]);
    expect(await as("authenticated", "fremd@example.com", "update public.orders set status = 'erledigt' returning id")).toEqual([]);
    await expect(
      as("authenticated", "fremd@example.com", `insert into public.availability (work_date, hours) values ('2026-12-01', 8)`),
    ).rejects.toThrow(/row-level security/);
    await expect(
      as("authenticated", "fremd@example.com", "select public.create_booking($1::jsonb, $2::jsonb)", [
        JSON.stringify(order("2026-11-26", 10)),
        JSON.stringify(items),
      ]),
    ).rejects.toThrow(/permission denied/);
  });

  it("lässt Admins lesen und den Status ändern, aber keine Aufträge anlegen oder löschen", async () => {
    const orders = await as<{ id: string }>("authenticated", "Team@Example.com", "select id from public.orders");
    expect(orders.length).toBeGreaterThan(0); // E-Mail wird ohne Beachtung der Schreibweise verglichen
    const updated = await as("authenticated", "team@example.com", "update public.orders set status = 'verschoben' where id = $1 returning status", [orders[0].id]);
    expect(updated).toEqual([{ status: "verschoben" }]);
    await expect(
      as("authenticated", "team@example.com", `update public.orders set status = 'kaputt' where id = $1`, [orders[0].id]),
    ).rejects.toThrow(/orders_status_check/);
    await expect(
      as("authenticated", "team@example.com", `insert into public.orders (contact_name, contact_email, contact_phone, street, postal_code, city, package, service_date, total_price_cents, total_duration_minutes, consents_accepted_at) values ('a','b','c','d','e','f','basis','2026-11-25',1,1,now())`),
    ).rejects.toThrow(/row-level security/);
    expect(await as("authenticated", "team@example.com", "delete from public.orders returning id")).toEqual([]);
    expect(await as("authenticated", "team@example.com", "select email from public.admins")).toEqual([{ email: "team@example.com" }]);
    await expect(
      as("authenticated", "team@example.com", `insert into public.admins (email) values ('neu@example.com')`),
    ).rejects.toThrow(/row-level security/);
  });

  it("lässt Admins Arbeitstage anlegen, ändern und löschen", async () => {
    const t = "team@example.com";
    await as("authenticated", t, `insert into public.availability (work_date, hours) values ('2026-12-05', 6)`);
    const changed = await as("authenticated", t, `update public.availability set hours = 7.5 where work_date = '2026-12-05' returning hours`);
    expect(Number((changed[0] as { hours: string }).hours)).toBe(7.5);
    await expect(as("authenticated", t, `update public.availability set hours = 25 where work_date = '2026-12-05'`)).rejects.toThrow(/availability_hours_range/);
    await expect(as("authenticated", t, `insert into public.availability (work_date, hours) values ('2026-12-05', 3)`)).rejects.toThrow(/availability_work_date_key/);
    expect(await as("authenticated", t, `delete from public.availability where work_date = '2026-12-05' returning work_date`)).toHaveLength(1);
  });
});
