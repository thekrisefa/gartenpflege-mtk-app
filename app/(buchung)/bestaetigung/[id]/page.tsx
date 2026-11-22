import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ClearBooking } from "@/components/ClearBooking";
import { DbNotice } from "@/components/DbNotice";
import { OrderSummary } from "@/components/OrderSummary";
import { Shell } from "@/components/Shell";
import { Callout, buttonSecondary } from "@/components/ui";
import { LEISTUNG_NAMEN } from "@/lib/booking/options";
import { fetchOrderById } from "@/lib/orders/supabase-repository";
import { createSecretClient } from "@/lib/supabase/admin";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Bestätigung | Gartenpflege MTK",
  robots: { index: false, follow: false },
};

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Shell>
      <Suspense fallback={<p role="status" className="text-muted">Wird geladen …</p>}>
        <Confirmation params={params} />
      </Suspense>
    </Shell>
  );
}

/** Zusammenfassung über die nicht erratbare uuid (FK 11: Gast ohne Konto). */
async function Confirmation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const client = createSecretClient();
  if (!client) return <DbNotice />;

  const order = await fetchOrderById(client, id);
  if (!order) notFound();

  const items = order.order_items ?? [];
  return (
    <>
      <ClearBooking />
      <h1 className="text-3xl font-bold tracking-tight">Vielen Dank, Ihr Auftrag ist gebucht</h1>
      <Callout>Eine Bestätigung per E-Mail folgt, sobald der Versand eingerichtet ist.</Callout>
      <OrderSummary
        items={items.map((i) => ({
          name: LEISTUNG_NAMEN[i.service],
          priceCents: i.price_cents,
          durationMinutes: Number(i.duration_minutes),
        }))}
        packageId={order.package}
        premiumSurchargeCents={order.premium_surcharge_cents}
        totalPriceCents={order.total_price_cents}
        totalDurationMinutes={Number(order.total_duration_minutes)}
        date={order.service_date}
        address={{ strasse: order.street, plz: order.postal_code, ort: order.city }}
        contact={{ name: order.contact_name, email: order.contact_email, telefon: order.contact_phone }}
        teamNotes={order.team_notes}
      />
      <Callout>In der Testphase erfolgt die Bezahlung nach der Ausführung.</Callout>
      <Link href="/" className={buttonSecondary}>
        Zur Startseite
      </Link>
    </>
  );
}
