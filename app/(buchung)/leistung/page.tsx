import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { ServiceCards } from "@/components/ServiceCards";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Leistung wählen | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/", label: "Zur Adresse" }}>
      <h1 className="text-3xl font-bold tracking-tight">Welche Leistung möchtest du buchen?</h1>
      <BookingGate>
        <ServiceCards />
      </BookingGate>
    </Shell>
  );
}
