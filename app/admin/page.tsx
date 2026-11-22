import { Suspense } from "react";
import Link from "next/link";
import { AdminFrame, Loading } from "@/components/admin/AdminFrame";
import { Callout, Card } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { LEISTUNG_NAMEN } from "@/lib/booking/options";
import { listOrders, parseStatusFilter, type OrderFilter } from "@/lib/orders/admin";
import { formatDateLong } from "@/lib/orders/dates";
import { ADMIN_STATUSES, STATUS_LABELS } from "@/lib/orders/types";

export default function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return (
    <AdminFrame active="auftraege" title="Aufträge">
      <Suspense fallback={<Loading />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </AdminFrame>
  );
}

const FILTERS: { value: OrderFilter; label: string }[] = [
  { value: "alle", label: "Alle" },
  ...ADMIN_STATUSES.map((s) => ({ value: s as OrderFilter, label: STATUS_LABELS[s] })),
];

async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { client } = await requireAdmin();
  const filter = parseStatusFilter((await searchParams).status);
  let orders;
  try {
    orders = await listOrders(client, filter);
  } catch {
    return <Callout tone="error">Die Aufträge konnten nicht geladen werden. Wurde die Migration ausgeführt?</Callout>;
  }

  return (
    <>
      <nav aria-label="Filter nach Status" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "alle" ? "/admin" : `/admin?status=${f.value}`}
            aria-current={f.value === filter ? "true" : undefined}
            className={`inline-flex min-h-12 items-center rounded-xl border px-4 text-base font-semibold ${
              f.value === filter ? "border-accent bg-accent-soft text-accent-dark ring-2 ring-accent" : "border-line bg-white"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <Callout>Keine Aufträge{filter === "alle" ? "" : ` mit dem Status „${STATUS_LABELS[filter]}“`}.</Callout>
      ) : (
        <ul className="grid gap-3" data-testid="auftragsliste">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/auftraege/${o.id}`} className="block">
                <Card className="hover:bg-accent-soft">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-lg font-bold">{formatDateLong(o.service_date)}</p>
                    <span className="rounded-full border border-zinc-500 px-3 py-1 text-sm font-semibold">
                      {STATUS_LABELS[o.status]}
                    </span>
                  </div>
                  <p className="mt-1">
                    {o.contact_name}, {o.city}
                  </p>
                  <p className="text-sm text-muted">{o.services.map((s) => LEISTUNG_NAMEN[s as keyof typeof LEISTUNG_NAMEN] ?? s).join(", ")}</p>
                  <p className="mt-1 font-semibold">
                    {formatEuro(o.total_price_cents)}
                    <span className="ml-2 text-sm font-normal text-muted">{formatDuration(o.total_duration_minutes)}</span>
                  </p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
