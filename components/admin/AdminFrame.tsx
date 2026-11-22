import type { ReactNode } from "react";
import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { buttonQuiet } from "@/components/ui";

const NAV = [
  { key: "auftraege", href: "/admin", label: "Aufträge" },
  { key: "verfuegbarkeiten", href: "/admin/verfuegbarkeiten", label: "Verfügbarkeiten" },
] as const;

/** Rahmen der Admin-Seiten: Kopf, Navigation, Abmelden. Gleiche Gestaltung wie die Kundenseiten. */
export function AdminFrame({
  active,
  title,
  children,
}: {
  active: (typeof NAV)[number]["key"];
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-bold tracking-wide text-accent">Gartenpflege MTK · Team</p>
        <form action={logoutAction}>
          <button type="submit" className={buttonQuiet}>
            Abmelden
          </button>
        </form>
      </div>
      <nav aria-label="Team-Navigation" className="mb-4 flex gap-2">
        {NAV.map((n) => (
          <Link
            key={n.key}
            href={n.href}
            aria-current={n.key === active ? "page" : undefined}
            className={`inline-flex min-h-12 items-center rounded-xl border px-4 text-base font-semibold ${
              n.key === active
                ? "border-accent bg-accent text-white"
                : "border-accent bg-white text-accent hover:bg-accent-soft"
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
      <main className="flex flex-1 flex-col gap-5">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {children}
      </main>
    </>
  );
}

export function Loading() {
  return (
    <p role="status" className="text-muted">
      Wird geladen …
    </p>
  );
}
