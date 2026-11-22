# Gartenpflege-App – Technisches Konzept v1.0

Stand: 22.11.2026 · Kristian und Anton

Markierungen: **[OFFEN]** noch zu klären · **[VORSCHLAG]** vorgeschlagen, noch nicht bestätigt · @Anton: Input von Anton nötig

## 1. Ziel und Umfang

Dieses Dokument beschreibt, wie die App technisch gebaut wird. Was sie können soll, steht im Fachkonzept v0.5 (kurz FK). Die Coding-Agents arbeiten nur nach diesen beiden Dokumenten. Wenn etwas fachlich unklar ist, fragen sie nach, statt selbst zu entscheiden.

**Version 1 (Testversion, nur für das Team):**

- Buchung der vier Katalogleistungen mit Eingaben, Fotos, Live-Preis und Dauer (FK 4.1)
- Übersicht mit Paketwahl, Terminwahl, Gastdaten, Speichern des Auftrags
- Admin-Ansicht mit Login: Aufträge ansehen, Verfügbarkeiten pflegen
- Bestätigungsmail an den Kunden, falls die Zeit reicht

**Später:** Bezahlung mit Stripe, Kundenkonto, Anfragen für sonstige Leistungen, Rechnungen, Erinnerungen, Rechtstexte. Erst danach geht die App an echte Kunden.

## 2. Architektur

Die App ist eine Web-App. Die Geschäftslogik, also Preise, Zeiten und Termine, ist ein eigenes Modul. Der Browser nutzt es nur für die Live-Anzeige; maßgeblich ist die Berechnung auf dem Server beim Absenden. So kann eine spätere Smartphone-App (Flutter) dieselbe Logik nutzen.

| Baustein | Technik | Aufgabe |
| --- | --- | --- |
| Web-App | Next.js mit TypeScript | Seiten für Kunden und Team, Server-Logik |
| Datenbank | Supabase (PostgreSQL), Region Frankfurt | Aufträge, Positionen, Verfügbarkeiten |
| Anmeldung | Supabase Auth | Login für das Team |
| Fotos | Supabase Storage, privater Speicher | Kundenfotos |
| Hosting | Vercel | Online-Stellen bei jedem Hochladen auf GitHub |
| E-Mail | Resend | Bestätigungsmails |
| Bezahlung | Stripe | erst in Runde 2 |

*Tabelle 1: Technische Bausteine*

**Gestaltung:** Tailwind CSS, für das Smartphone optimiert. Oberfläche auf Deutsch, Programmcode auf Englisch.

## 3. Datenmodell

| Tabelle | Inhalt | Wichtige Felder |
| --- | --- | --- |
| orders | ein Auftrag | Kontaktdaten (Name, E-Mail, Telefon), Adresse, Paket, Termin, Infos für das Team, Gesamtpreis, Gesamtdauer, Status |
| order_items | eine Leistung im Auftrag, z. B. eine Hecke | Leistungsart, Angaben als strukturiertes Feld, berechneter Preis, berechnete Dauer |
| photos | ein Foto | zugehörige Position, Speicherpfad |
| availability | ein Arbeitstag des Teams | Datum, verfügbare Stunden |
| admins | Teammitglieder mit Zugriff | E-Mail-Adresse |

*Tabelle 2: Datenmodell*

- **Status** wie im FK, Tabelle 18. In Version 1 ist jeder Auftrag nach dem Absenden „gebucht“, die Zahlung „offen“.
- **Zugriff:** Kunden dürfen nur einen neuen Auftrag anlegen. Lesen und Ändern darf nur das Team. Das regeln Zugriffsregeln direkt in der Datenbank (Row Level Security).

## 4. Preis- und Zeitlogik

Die Berechnung ist das Herzstück und wird als eigenes Modul ohne Abhängigkeit von Datenbank oder Oberfläche gebaut.

- **Modul:** `lib/pricing` mit je einer Funktion pro Leistung. Eingabe sind die Angaben des Kunden, Ausgabe sind Preis und Dauer. Danach gilt der Mindestpreis von 50 € je Leistung (FK 3.2).
- **Werte:** stehen alle in einer Datei `config/prices.ts`, nicht im Code verteilt. Anton kann sie später ändern, ohne die Logik anzufassen.
- **Fehlende Werte:** Wo Anton noch nichts eingetragen hat, stehen vorläufige Testwerte, im Code als `TESTWERT` markiert.
- **Rundung:** Preise auf Cent, Dauer beim Heckenschnitt auf volle Stunden aufgerundet (FK 3.2.1).
- **Prüfung:** Die Beispiele aus dem FK sind automatische Tests, z. B. 12 m Hecke ergibt 85,68 € und 100 m² wenig Laub ergibt 50 €.

| Wert | Testwert |
| --- | --- |
| Verwilderung stark (Hecke) | +20 % |
| Premium-Aufpreis | +20 % auf den Auftrag |
| Unkraut, Fläche je m² | Rasen 2 €, Pflaster 3 €, lose Steine 2,50 € |
| Unkraut, Kante je lfd. Meter | Rasen 1,50 €, Pflaster 2 €, lose Steine 1,50 € |
| Unkraut, viel Bewuchs | +30 % |
| Unkraut, Zeitbedarf | 30 Min. je 10 m² bzw. 10 lfd. Meter |
| Rasen über 1.000 m² | 0,30 € je weiterem m² |

*Tabelle 3: Vorläufige Testwerte (bis Anton sie festlegt)*

## 5. Seiten

| Bereich | Seite | Inhalt |
| --- | --- | --- |
| Kunde | Start | Kurze Erklärung, Eingabe der Adresse, Prüfung der PLZ |
| Kunde | Leistung | Leistung wählen und Angaben machen, Preis und Dauer live |
| Kunde | Übersicht | Alle Leistungen, Paket, Infos für das Team |
| Kunde | Termin | Kalender der nächsten 30 Tage, freie Tage grün |
| Kunde | Kontakt und Abschluss | Gastdaten, Bestätigungen, Absenden |
| Kunde | Bestätigung | Zusammenfassung des Auftrags |
| Team | Login | Anmeldung mit E-Mail und Passwort |
| Team | Aufträge | Liste und Kalender, Details mit Fotos |
| Team | Verfügbarkeiten | Arbeitstage und Stunden pflegen |

*Tabelle 4: Seiten der Version 1*

- **Einzugsgebiet:** Prüfung über eine Liste der Postleitzahlen von Main-Taunus-Kreis, Hochtaunus-Kreis und Frankfurt, ebenfalls in der Konfiguration.
- **Zwischenstand:** Die Angaben bleiben bis zum Absenden im Browser gespeichert, damit beim Zurückblättern nichts verloren geht.
- **Freie Tage:** Ein Tag ist frei, wenn die verfügbaren Stunden minus bereits gebuchte Dauer mindestens die Dauer des neuen Auftrags ergeben.

## 6. Qualität und Ablauf

- **Tests:** Unit-Tests (Vitest) für die Preis- und Zeitlogik, ein End-to-End-Test (Playwright) für eine komplette Buchung.
- **Automatische Prüfung:** Bei jedem Hochladen laufen auf GitHub alle Tests (GitHub Actions). Schlägt einer fehl, wird nicht veröffentlicht.
- **Arbeitsweise:** Jedes Arbeitspaket auf einem eigenen Branch. Erst wenn die Tests grün sind und die Prüfung gegen das Konzept passt, kommt es auf main. Vercel stellt main automatisch online und zeigt jeden Branch vorab unter einer eigenen Adresse.
- **Geheimnisse:** Zugangsschlüssel stehen nie im Code, sondern nur in den Einstellungen von Vercel und in einer lokalen Datei, die nicht hochgeladen wird.
- **Datenschutz:** Daten und Fotos liegen in Frankfurt, Fotos nur für das Team sichtbar.

## 7. Arbeitspakete

| Nr. | Paket | Fertig, wenn |
| --- | --- | --- |
| 1 | Grundgerüst: Next.js, Tailwind, Tests, GitHub Actions | Startseite läuft, Tests laufen automatisch auf GitHub |
| 2 | Preis- und Zeitlogik mit Konfiguration | alle Beispiele aus dem FK als Tests grün |
| 3 | Buchungsablauf bis zur Übersicht | Kunde kann mehrere Leistungen anlegen und sieht korrekte Preise |
| 4 | Datenbank, Termin, Gastdaten, Absenden | Auftrag mit Positionen landet in Supabase, Bestätigungsseite erscheint |
| 5 | Admin-Ansicht | Team sieht Aufträge mit Details und pflegt Verfügbarkeiten |
| 6 | Fotos und Bestätigungsmail | Fotos im Admin sichtbar, Kunde erhält E-Mail |

*Tabelle 5: Arbeitspakete der Version 1*

[OFFEN] Domain für die App (z. B. gartenpflege-mtk.de). Bis dahin läuft sie unter einer Adresse von Vercel.
