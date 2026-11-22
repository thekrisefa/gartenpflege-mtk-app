import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { Overview } from "@/components/Overview";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Übersicht | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={3} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Deine Übersicht</h1>
      <BookingGate>
        <Overview />
      </BookingGate>
    </Shell>
  );
}
