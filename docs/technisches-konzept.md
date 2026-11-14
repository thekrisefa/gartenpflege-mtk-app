# Gartenpflege-App – Technisches Konzept (Entwurf v0.1)

Stand: 14.11.2026. Ergänzt das [Fachkonzept](fachkonzept.md) um die technischen Festlegungen.

## Architektur

Web-App, erreichbar per Link oder QR-Code. Die gesamte Geschäftslogik (Preisberechnung, Buchungen, Konten) liegt im Backend, nicht im Frontend, damit später eine native Flutter-App dasselbe Backend nutzen kann.

## Frontend

Next.js mit TypeScript.

## Backend

Supabase für Datenbank, Anmeldung und Speicher für Kundenfotos, gehostet in der Region Frankfurt.

## Bezahlung

Stripe mit Apple Pay, Karte und Vorauskasse.

## Karte

Google Maps oder Mapbox zum Markieren von Flächen und Hecken auf dem Satellitenbild. Die Entscheidung ist noch offen.

## Hosting

Vercel. Jede Änderung bekommt eine eigene Vorschau-Adresse, live geht nur der Stand auf main.

## Tests

Unit-Tests für die Preisberechnung und End-to-End-Tests für den kompletten Buchungsablauf.

## Continuous Integration

Bei jedem Push laufen alle Tests über GitHub Actions. Fällt ein Test durch, wird nicht live gestellt.

## Offene Punkte

- Kartenanbieter: Google Maps oder Mapbox
- Datenmodell
- Welches KI-Modell die Fotos auswertet
