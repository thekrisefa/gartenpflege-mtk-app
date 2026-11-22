-- Gartenpflege MTK: Datenbankstruktur für Version 1 (TK 3).
-- Idempotent: kann im SQL-Editor von Supabase mehrfach ausgeführt werden.
--
-- Zugriffsmodell
--   * Kunden schreiben nie direkt in die Datenbank. Die App legt Aufträge über die
--     Funktion create_booking() an, und zwar nur mit dem geheimen Schlüssel (Rolle service_role).
--   * Lesen und Ändern dürfen nur angemeldete Nutzer, deren E-Mail in der Tabelle admins steht.
--   * Row Level Security (RLS) ist auf allen Tabellen aktiv.

-- ---------------------------------------------------------------------------
-- Hilfsfunktionen
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------------

-- Teammitglieder mit Zugriff. Angelegt werden sie von Hand (siehe Anleitung im Abschlussbericht).
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now(),
  constraint admins_email_lowercase check (email = lower(email))
);
create unique index if not exists admins_email_key on public.admins (email);

-- Ein Arbeitstag des Teams.
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  work_date date not null,
  hours numeric(4, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_hours_range check (hours > 0 and hours <= 24)
);
create unique index if not exists availability_work_date_key on public.availability (work_date);

-- Ein Auftrag (Gastbuchung, Kontaktdaten direkt am Auftrag).
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null,
  street text not null,
  postal_code text not null,
  city text not null,
  package text not null,
  service_date date not null,
  team_notes text not null default '',
  premium_surcharge_cents integer not null default 0,
  total_price_cents integer not null,
  total_duration_minutes numeric(8, 2) not null,
  status text not null default 'gebucht',
  payment_status text not null default 'offen',
  -- Zeitpunkt, zu dem alle Bestätigungen vor dem Absenden erteilt wurden (FK 4.1 Schritt 9, FK 7.1).
  consents_accepted_at timestamptz not null,
  constraint orders_package_check check (package in ('basis', 'premium')),
  constraint orders_status_check check (
    status in ('angefragt', 'angebot_gesendet', 'gebucht', 'verschoben', 'storniert', 'erledigt')
  ),
  constraint orders_payment_status_check check (payment_status in ('offen', 'hinterlegt', 'bezahlt', 'erstattet')),
  constraint orders_price_check check (total_price_cents >= 0 and premium_surcharge_cents >= 0),
  constraint orders_duration_check check (total_duration_minutes >= 0)
);
create index if not exists orders_service_date_idx on public.orders (service_date);
create index if not exists orders_status_service_date_idx on public.orders (status, service_date);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- Eine Leistung im Auftrag. Angaben je Position (z. B. alle Hecken) stehen als JSON in details.
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  position integer not null,
  service text not null,
  details jsonb not null,
  price_cents integer not null,
  duration_minutes numeric(8, 2) not null,
  created_at timestamptz not null default now(),
  constraint order_items_service_check check (
    service in ('heckenschnitt', 'rasenmaehen', 'laubbeseitigung', 'unkrautentfernung')
  ),
  constraint order_items_price_check check (price_cents >= 0),
  constraint order_items_duration_check check (duration_minutes >= 0)
);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- Ein Foto (nur Struktur; der Upload folgt in Arbeitspaket 6).
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);
create index if not exists photos_order_item_id_idx on public.photos (order_item_id);

-- Zeitstempel updated_at automatisch pflegen.
drop trigger if exists availability_set_updated_at on public.availability;
create trigger availability_set_updated_at
  before update on public.availability
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Admin-Prüfung für die Zugriffsregeln
-- ---------------------------------------------------------------------------

-- Läuft mit den Rechten des Besitzers, damit die Prüfung nicht selbst an RLS scheitert.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Auftrag atomar anlegen (mit Kapazitätsprüfung, kein Überbuchen)
-- ---------------------------------------------------------------------------

-- p_order: Felder des Auftrags, p_items: Array der Positionen. Beides berechnet die App auf dem Server.
-- Die Zeile des Arbeitstags wird gesperrt, damit gleichzeitige Buchungen nacheinander geprüft werden.
-- Fehler: 'no_availability' (Tag nicht angelegt), 'capacity_exceeded' (nicht genug Stunden frei).
create or replace function public.create_booking(p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_date date := (p_order ->> 'service_date')::date;
  v_duration numeric := (p_order ->> 'total_duration_minutes')::numeric;
  v_hours numeric;
  v_booked numeric;
  v_order_id uuid;
begin
  select a.hours into v_hours
  from public.availability a
  where a.work_date = v_date
  for update;

  if v_hours is null then
    raise exception 'no_availability';
  end if;

  select coalesce(sum(o.total_duration_minutes), 0) into v_booked
  from public.orders o
  where o.service_date = v_date and o.status = 'gebucht';

  if v_hours * 60 - v_booked < v_duration then
    raise exception 'capacity_exceeded';
  end if;

  insert into public.orders (
    contact_name, contact_email, contact_phone,
    street, postal_code, city,
    package, service_date, team_notes,
    premium_surcharge_cents, total_price_cents, total_duration_minutes,
    status, payment_status, consents_accepted_at
  ) values (
    p_order ->> 'contact_name', p_order ->> 'contact_email', p_order ->> 'contact_phone',
    p_order ->> 'street', p_order ->> 'postal_code', p_order ->> 'city',
    p_order ->> 'package', v_date, coalesce(p_order ->> 'team_notes', ''),
    (p_order ->> 'premium_surcharge_cents')::integer,
    (p_order ->> 'total_price_cents')::integer,
    v_duration,
    'gebucht', 'offen', (p_order ->> 'consents_accepted_at')::timestamptz
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, position, service, details, price_cents, duration_minutes)
  select
    v_order_id,
    (i ->> 'position')::integer,
    i ->> 'service',
    i -> 'details',
    (i ->> 'price_cents')::integer,
    (i ->> 'duration_minutes')::numeric
  from jsonb_array_elements(p_items) as i;

  return v_order_id;
end;
$$;

-- Nur die App mit dem geheimen Schlüssel darf Aufträge anlegen.
revoke all on function public.create_booking(jsonb, jsonb) from public;
revoke all on function public.create_booking(jsonb, jsonb) from anon;
revoke all on function public.create_booking(jsonb, jsonb) from authenticated;
grant execute on function public.create_booking(jsonb, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.admins enable row level security;
alter table public.availability enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.photos enable row level security;

-- Anonyme Nutzer (Besucher ohne Anmeldung) haben auf keine Tabelle Zugriff.
revoke all on public.admins, public.availability, public.orders, public.order_items, public.photos from anon;

-- admins: Teammitglieder sehen die Liste, Änderungen nur direkt in Supabase (service_role bzw. SQL-Editor).
drop policy if exists admins_select on public.admins;
create policy admins_select on public.admins
  for select to authenticated
  using (public.is_admin());

-- availability: Team liest und pflegt Arbeitstage.
drop policy if exists availability_select on public.availability;
create policy availability_select on public.availability
  for select to authenticated using (public.is_admin());

drop policy if exists availability_insert on public.availability;
create policy availability_insert on public.availability
  for insert to authenticated with check (public.is_admin());

drop policy if exists availability_update on public.availability;
create policy availability_update on public.availability
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists availability_delete on public.availability;
create policy availability_delete on public.availability
  for delete to authenticated using (public.is_admin());

-- orders: Team liest und ändert (z. B. Status). Anlegen nur über create_booking(), Löschen gar nicht.
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- order_items und photos: Team liest. Fotos kommen mit Arbeitspaket 6.
drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items
  for select to authenticated using (public.is_admin());

drop policy if exists photos_select on public.photos;
create policy photos_select on public.photos
  for select to authenticated using (public.is_admin());
