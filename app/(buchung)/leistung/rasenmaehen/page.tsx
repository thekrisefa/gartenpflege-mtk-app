import type { Metadata } from "next";
import { RasenForm } from "@/components/RasenForm";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Rasenmähen | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Rasenmähen</h1>
      <BookingGate>
        <RasenForm />
      </BookingGate>
    </Shell>
  );
}
