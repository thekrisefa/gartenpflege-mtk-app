import type { Metadata } from "next";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Widerrufsbelehrung | Gartenpflege MTK" };

// Platzhalter: Der Rechtstext wird vor dem Start mit echten Kunden ergänzt (FK 15).
export default function Page() {
  return (
    <Shell back={{ href: "/kontakt", label: "Zurück zu den Kontaktdaten" }}>
      <h1 className="text-3xl font-bold tracking-tight">Widerrufsbelehrung</h1>
      <p>Wird vor dem Start ergänzt.</p>
    </Shell>
  );
}
