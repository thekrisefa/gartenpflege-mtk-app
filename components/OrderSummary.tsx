import { formatDateLong } from "@/lib/orders/dates";
import { formatDuration, formatEuro } from "@/lib/booking/format";
import { PACKAGE_LABELS, type PackageId } from "@/lib/orders/types";
import { Card } from "./ui";

export interface SummaryItem {
  name: string;
  priceCents: number;
  durationMinutes: number;
}

export interface OrderSummaryProps {
  items: SummaryItem[];
  packageId: PackageId;
  premiumSurchargeCents: number;
  totalPriceCents: number;
  totalDurationMinutes: number;
  /** "JJJJ-MM-TT" */
  date?: string;
  address?: { strasse: string; plz: string; ort: string };
  contact?: { name: string; email: string; telefon: string };
  teamNotes?: string;
}

/** Zusammenfassung eines Auftrags für Kunden (Kontaktseite und Bestätigung). */
export function OrderSummary(p: OrderSummaryProps) {
  return (
    <Card>
      <dl className="grid gap-3">
        {p.date ? (
          <Row label="Termin (Tag)" value={formatDateLong(p.date)} testId="summary-date" />
        ) : null}
        {p.address ? (
          <Row label="Adresse" value={`${p.address.strasse}, ${p.address.plz} ${p.address.ort}`} testId="summary-address" />
        ) : null}
        {p.contact ? (
          <Row label="Kontakt" value={`${p.contact.name}, ${p.contact.email}, ${p.contact.telefon}`} />
        ) : null}
        <div>
          <dt className="text-sm font-semibold text-muted">Leistungen</dt>
          <dd>
            <ul className="mt-1 grid gap-1">
              {p.items.map((i) => (
                <li key={i.name} className="flex items-baseline justify-between gap-3">
                  <span>{i.name}</span>
                  <span className="text-right">
                    <span className="font-semibold">{formatEuro(i.priceCents)}</span>
                    <span className="ml-2 text-sm text-muted">{formatDuration(i.durationMinutes)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <Row
          label="Paket"
          value={
            p.packageId === "premium" && p.premiumSurchargeCents > 0
              ? `${PACKAGE_LABELS[p.packageId]} (Aufpreis ${formatEuro(p.premiumSurchargeCents)})`
              : PACKAGE_LABELS[p.packageId]
          }
        />
        {p.teamNotes ? <Row label="Infos für das Team" value={p.teamNotes} /> : null}
        <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
          <dt className="text-lg font-bold">Gesamtpreis</dt>
          <dd className="text-right">
            <span data-testid="summary-total" className="text-lg font-bold">
              {formatEuro(p.totalPriceCents)}
            </span>
            <span className="ml-2 text-sm text-muted">{formatDuration(p.totalDurationMinutes)}</span>
          </dd>
        </div>
      </dl>
    </Card>
  );
}

function Row({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd data-testid={testId} className="whitespace-pre-line">
        {value}
      </dd>
    </div>
  );
}
