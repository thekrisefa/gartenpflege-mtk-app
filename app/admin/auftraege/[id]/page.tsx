import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminFrame, Loading } from "@/components/admin/AdminFrame";
import { StatusForm } from "@/components/admin/StatusForm";
import { Callout, Card } from "@/components/ui";
import { BackLink } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { LEISTUNG_NAMEN } from "@/lib/booking/options";
import { getOrder } from "@/lib/orders/admin";
import { formatDateLong, formatDateTime } from "@/lib/orders/dates";
import { describeItem } from "@/lib/orders/describe";
import { PACKAGE_LABELS, PAYMENT_LABELS } from "@/lib/orders/types";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminFrame active="auftraege" title="Auftrag">
      <BackLink href="/admin">Zur Auftragsliste</BackLink>
      <Suspense fallback={<Loading />}>
        <Detail params={params} />
      </Suspense>
    </AdminFrame>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { client } = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  let order;
  try {
    order = await getOrder(client, id);
  } catch {
    return <Callout tone="error">Der Auftrag konnte nicht geladen werden.</Callout>;
  }
  if (!order) notFound();
  const items = order.order_items ?? [];

  return (
    <>
      <Card>
        <StatusForm key={order.status} orderId={order.id} status={order.status} />
      </Card>

      <Card>
        <dl className="grid gap-3">
          <Row label="Termin (Tag)" value={formatDateLong(order.service_date)} />
          <Row label="Paket" value={PACKAGE_LABELS[order.package]} />
          <Row label="Zahlung" value={PAYMENT_LABELS[order.payment_status] ?? order.payment_status} />
          <Row label="Gesamtpreis" value={formatEuro(order.total_price_cents)} />
          <Row label="Gesamtdauer" value={formatDuration(Number(order.total_duration_minutes))} />
          {order.premium_surcharge_cents > 0 ? (
            <Row label="davon Premium-Aufpreis" value={formatEuro(order.premium_surcharge_cents)} />
          ) : null}
        </dl>
      </Card>

      <Card>
        <h2 className="mb-2 text-xl font-bold">Kunde</h2>
        <dl className="grid gap-3">
          <Row label="Name" value={order.contact_name} />
          <div>
            <dt className="text-sm font-semibold text-muted">E-Mail</dt>
            <dd>
              <a className="font-medium text-accent underline" href={`mailto:${order.contact_email}`}>
                {order.contact_email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-muted">Telefon</dt>
            <dd>
              <a className="font-medium text-accent underline" href={`tel:${order.contact_phone.replace(/[^\d+]/g, "")}`}>
                {order.contact_phone}
              </a>
            </dd>
          </div>
          <Row label="Adresse" value={`${order.street}\n${order.postal_code} ${order.city}`} />
        </dl>
      </Card>

      <Card>
        <h2 className="mb-2 text-xl font-bold">Infos für das Team</h2>
        <p className="whitespace-pre-line">{order.team_notes || "Keine Angaben."}</p>
      </Card>

      <section className="grid gap-3" aria-labelledby="positionen">
        <h2 id="positionen" className="text-xl font-bold">
          Positionen
        </h2>
        {items.map((item) => (
          <Card key={item.id}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-bold">{LEISTUNG_NAMEN[item.service]}</h3>
              <p className="text-right font-semibold">
                {formatEuro(item.price_cents)}
                <span className="ml-2 text-sm font-normal text-muted">{formatDuration(Number(item.duration_minutes))}</span>
              </p>
            </div>
            <div className="mt-2 grid gap-3">
              {describeItem(item.service, item.details).map((block) => (
                <div key={block.title}>
                  <p className="font-semibold">{block.title}</p>
                  <dl className="mt-1 grid gap-0.5 text-base">
                    {block.rows.map((r) => (
                      <div key={r.label} className="flex justify-between gap-3">
                        <dt className="text-muted">{r.label}</dt>
                        <dd className="text-right">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </Card>
        ))}
        <p className="text-sm text-muted">Fotos: folgen mit dem Upload (Arbeitspaket 6).</p>
      </section>

      <p className="text-sm text-muted">
        Eingegangen am {formatDateTime(order.created_at)}. Bestätigungen (Zusatzkosten, AGB und Widerrufsbelehrung,
        Beginn vor Ablauf der Widerrufsfrist) erteilt am {formatDateTime(order.consents_accepted_at)}.
      </p>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="whitespace-pre-line">{value}</dd>
    </div>
  );
}
