import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";
import { Callout } from "@/components/ui";

export const metadata: Metadata = { title: "Termin | Gartenpflege MTK" };

// Platzhalter: Die Terminwahl entsteht in Arbeitspaket 4.
export default function Page() {
  return (
    <Shell step={4} back={{ href: "/uebersicht", label: "Zur Übersicht" }}>
      <h1 className="text-3xl font-bold tracking-tight">Terminwahl folgt</h1>
      <BookingGate>
        <Callout>Hier wählst du bald deinen Termin. Deine Angaben bleiben gespeichert.</Callout>
      </BookingGate>
    </Shell>
  );
}
