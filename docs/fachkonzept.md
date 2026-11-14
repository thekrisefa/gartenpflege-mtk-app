# Gartenpflege-App – Fachkonzept (Entwurf v0.1)

Stand: 14.11.2026. Entwurf von Kristian, zur Abstimmung mit dem Gründerteam. Offene Fragen sind mit [OFFEN] markiert.

## 1. Ziel und Leitbild

Die App vereinfacht die Buchung von Gartenpflegeleistungen so stark, dass Kunden ohne Telefonate, Vor-Ort-Termine und Angebotsschleifen buchen und bezahlen können. Leitbild ist ein Neobroker: Die App ersetzt das Büro, dadurch sinken Kosten und Wartezeit.

Ziele:

- Buchung in wenigen Minuten, ohne Bürokratie
- Direkte Bezahlung (Apple Pay, Karte, Vorauskasse)
- Neukundengewinnung über einen einfachen Einstieg per Link oder QR-Code
- Weniger Verwaltungsaufwand für das Team

## 2. Zielgruppe und Problem

Zielgruppe: Besitzer von Häusern mit großen Grundstücken (viel Rasen, viel Hecke), die keine Zeit oder Lust auf Gartenarbeit haben. Privatkunden und gewerbliche Kunden.

Problem heute: Gartenpflegefirmen sind teuer und haben lange Vorlaufzeiten, weil sie ausgebucht sind.

- [OFFEN] Einzugsgebiet: Welche Orte bzw. welcher Radius?
- [OFFEN] Unterscheidet sich der Ablauf für Gewerbekunden (z. B. Rechnung statt Sofortzahlung, Rahmenverträge)?

## 3. Leistungen und Preislogik

Angeboten werden Gartenpflegeleistungen, für die kein Meisterbrief nötig ist. Preise sind Festpreise pro Einheit.

| Leistung | Preiseinheit | Preis | Einflussfaktoren |
| --- | --- | --- | --- |
| Heckenschnitt | pro m² oder lfd. Meter [OFFEN] | [OFFEN] | Höhe, Verwilderung, Grünschnitt-Entsorgung |
| Rasenmähen | pro m² | [OFFEN] | Zustand, Häufigkeit |
| Weitere Leistungen | [OFFEN] | [OFFEN] | [OFFEN] |

- [OFFEN] Vollständige Leistungsliste
- [OFFEN] Zuschläge (Höhe, Entsorgung, Anfahrt) und Mindestauftragswert
- [OFFEN] Einmalaufträge und/oder wiederkehrende Pflege (Abo)?

## 4. Buchungsablauf aus Kundensicht (Version 1)

1. Kunde öffnet die Web-App über Link oder QR-Code, ohne Download.
2. Kunde gibt seine Adresse ein und prüft, ob sie im Einzugsgebiet liegt.
3. Kunde wählt Leistungen aus.
4. Kunde markiert auf dem Satellitenbild die Flächen (Rasen) bzw. Linien (Hecke); die App berechnet Quadratmeter und Meter.
5. Kunde lädt Fotos hoch. Eine KI schätzt daraus Zustand und Aufwand (z. B. Heckenhöhe, Verwilderung) und füllt die Preisparameter vor.
6. Kunde prüft und korrigiert die Werte und sieht den Preis sofort.
7. Kunde wählt einen freien Termin.
8. Kunde bezahlt per Apple Pay, Karte oder Vorauskasse.
9. Das Team bestätigt den Auftrag; der Preis wird verbindlich. [OFFEN] Bestätigung immer manuell oder ab einer Grenze automatisch?
10. Kunde erhält Bestätigung und Erinnerung vor dem Termin.

- [OFFEN] Was passiert, wenn vor Ort mehr Arbeit ist als angegeben (Nachberechnung, Erstattung)?
- [OFFEN] Stornierungsregeln
- [OFFEN] Braucht der Kunde ein Konto oder reicht E-Mail und Telefonnummer?

## 5. Sicht des Teams (Version 1)

- Übersicht neuer Buchungen mit Karte, Fotos und KI-Schätzung
- Preis prüfen, anpassen und freigeben
- Kalender mit eigenen Verfügbarkeiten
- Status je Auftrag: angefragt, bestätigt, erledigt, bezahlt

- [OFFEN] Wer pflegt die Verfügbarkeiten, und wie werden Termine zwischen den beiden aufgeteilt?
- [OFFEN] Rechnungen: Aus der App heraus oder über ein bestehendes Programm?

## 6. Bewusst nicht in Version 1

- Native App im App Store (zunächst Web-App)
- Automatische Erkennung von Hecken und Flächen aus Luftbildern
- Auswertung von Google Street View
- Abo-Modelle [OFFEN], falls sie doch zentral sind

## 7. Offene Fragen für die Sitzung mit dem Gründerteam

1. Vollständige Leistungsliste mit Preiseinheit und Preis
2. Zuschläge, Mindestauftragswert, Einzugsgebiet
3. Einmalig, wiederkehrend oder beides
4. Ablauf für Gewerbekunden
5. Freigabe der Preise: immer manuell oder automatisch
6. Umgang mit Mehraufwand vor Ort und Stornierungen
7. Kundenkonto ja oder nein
8. Terminplanung und Rechnungsstellung
9. Vorhandene Designs: Welche Screens gibt es schon?
