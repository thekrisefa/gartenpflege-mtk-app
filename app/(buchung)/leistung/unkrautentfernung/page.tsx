import type { Metadata } from "next";
import { UnkrautSection } from "@/components/UnkrautSection";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Unkrautentfernung | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Unkrautentfernung</h1>
      <BookingGate>
        <UnkrautSection />
      </BookingGate>
    </Shell>
  );
}
