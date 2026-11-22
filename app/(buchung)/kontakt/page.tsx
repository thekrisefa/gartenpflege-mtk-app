import type { Metadata } from "next";
import { BookingGate } from "@/components/BookingGate";
import { ContactForm } from "@/components/ContactForm";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "Kontakt und Abschluss | Gartenpflege MTK" };

export default function Page() {
  return (
    <Shell step={5} back={{ href: "/termin", label: "Zur Terminwahl" }}>
      <h1 className="text-3xl font-bold tracking-tight">Fast geschafft</h1>
      <BookingGate>
        <ContactForm />
      </BookingGate>
    </Shell>
  );
}
