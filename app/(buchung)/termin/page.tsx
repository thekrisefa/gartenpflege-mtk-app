import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";
import { TerminPicker } from "@/components/TerminPicker";

export const metadata: Metadata = { title: "Termin | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={4} back={{ href: "/uebersicht", label: "Zur Übersicht" }}>
      <h1 className="text-3xl font-bold tracking-tight">Wann soll es losgehen?</h1>
      <BookingGate>
        <TerminPicker />
      </BookingGate>
    </Shell>
  );
}
