import { DB_NOT_CONNECTED } from "@/lib/supabase/env";
import { Callout } from "./ui";

/** Hinweis für Seiten, die die Datenbank brauchen, solange keine Zugangsdaten gesetzt sind. */
export function DbNotice({ audience = "customer" }: { audience?: "customer" | "team" }) {
  return (
    <Callout tone="warn">
      <p className="font-semibold">{DB_NOT_CONNECTED}</p>
      <p className="mt-1">
        {audience === "team"
          ? "Trage NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY und SUPABASE_SECRET_KEY ein (lokal in .env.local, in Vercel unter Environment Variables) und führe die Migration aus."
          : "Diese Seite braucht die Datenbank und ist deshalb gerade nicht verfügbar."}
      </p>
    </Callout>
  );
}
