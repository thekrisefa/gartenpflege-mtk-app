import type { Metadata } from "next";
import { HeckenSection } from "@/components/HeckenSection";
import { BookingGate } from "@/components/BookingGate";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Heckenschnitt | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={2} back={{ href: "/leistung", label: "Zur Leistungsauswahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Heckenschnitt</h1>
      <BookingGate>
        <HeckenSection />
      </BookingGate>
    </Shell>
  );
}
