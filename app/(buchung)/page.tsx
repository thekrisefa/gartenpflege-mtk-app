import { AddressForm } from "@/components/AddressForm";
import { Card } from "@/components/ui";
import { Shell } from "@/components/Shell";

export default function Home() {
  return (
    <Shell step={1}>
      <section className="grid gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Gartenpflege MTK</h1>
        <p className="text-lg text-muted">
          Hecke, Rasen, Laub und Unkraut: Du buchst deine Gartenpflege in wenigen Minuten online. Ohne Anmeldung, ohne
          Besichtigung, mit sofortiger Preisanzeige.
        </p>
        <ol className="grid gap-1 text-base text-ink">
          <li>1. Adresse eingeben</li>
          <li>2. Leistungen wählen, Maße angeben und Fotos hinzufügen</li>
          <li>3. Paket und Termin wählen</li>
        </ol>
        <p className="text-sm text-muted">
          Wir sind im Main-Taunus-Kreis, im Hochtaunuskreis und in Frankfurt am Main für dich da.
        </p>
      </section>
      <Card>
        <h2 className="mb-3 text-xl font-semibold">Wo soll gearbeitet werden?</h2>
        <AddressForm />
      </Card>
    </Shell>
  );
}
