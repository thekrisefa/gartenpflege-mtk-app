import type { Metadata } from "next";
import { LaubForm } from "@/components/LaubForm";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Laubbeseitigung | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Laubbeseitigung</h1>
      <BookingGate>
        <LaubForm />
      </BookingGate>
    </Shell>
  );
}
