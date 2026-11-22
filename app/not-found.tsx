import Link from "next/link";
import { Shell } from "@/components/Shell";
import { buttonPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <Shell>
      <h1 className="text-3xl font-bold tracking-tight">Seite nicht gefunden</h1>
      <p>Diese Seite gibt es nicht oder der Link ist nicht mehr gültig.</p>
      <Link href="/" className={buttonPrimary}>
        Zur Startseite
      </Link>
    </Shell>
  );
}
