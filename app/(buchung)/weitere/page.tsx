import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { MoreServices } from "@/components/MoreServices";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Weitere Leistung | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Weitere Leistung hinzufügen?</h1>
      <BookingGate>
        <MoreServices />
      </BookingGate>
    </Shell>
  );
}
