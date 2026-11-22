import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { DbNotice } from "@/components/DbNotice";
import { LoginForm } from "@/components/admin/LoginForm";
import { Callout, Card } from "@/components/ui";
import { isDatabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Anmeldung | Gartenpflege MTK" };

export default function Page({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  return (
    <main className="flex flex-1 flex-col gap-5">
      <p className="text-sm font-bold tracking-wide text-accent">Gartenpflege MTK · Team</p>
      <h1 className="text-3xl font-bold tracking-tight">Anmeldung für das Team</h1>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <Card>
        <Suspense fallback={<p role="status" className="text-muted">Wird geladen …</p>}>
          <Form />
        </Suspense>
      </Card>
    </main>
  );
}

async function Notice({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  const { fehler } = await searchParams;
  return fehler === "berechtigung" ? (
    <Callout tone="error">Dieses Konto hat keinen Zugriff auf die Team-Ansicht. Du wurdest abgemeldet.</Callout>
  ) : null;
}

async function Form() {
  // Zur Laufzeit prüfen, nicht beim Build: Die Zugangsdaten können erst dann vorhanden sein.
  await connection();
  // Ohne Zugangsdaten ist keine Anmeldung möglich; dann gibt es nur den Hinweis.
  if (!isDatabaseConfigured()) return <DbNotice audience="team" />;
  return <LoginForm />;
}
