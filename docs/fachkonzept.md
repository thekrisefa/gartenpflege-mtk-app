# Gartenpflege-App – Fachkonzept v0.5

Stand: 22.11.2026 · Kristian und Anton

Markierungen: **[OFFEN]** noch zu klären · **[VORSCHLAG]** vorgeschlagen, noch nicht bestätigt · @Anton: Input von Anton nötig

## 1. Ziel und Leitbild

Die App macht die Buchung von Gartenpflege so einfach, dass Kunden ohne Telefonat, Besichtigung und Angebotsschleife buchen und bezahlen. Leitbild ist ein Neobroker: Die App ersetzt das Büro, dadurch sinken Kosten und Wartezeit.

**Kernidee:** Das Aufmessen übernimmt der Kunde selbst. In Version 1 gibt er die Werte direkt ein und lädt Fotos hoch, später helfen Satellitenbild und KI. Das spart dem Team die Anfahrt zur Besichtigung. Grundlage ist Vertrauen: Der Kunde macht ehrliche Angaben, das Team prüft sie anhand der Fotos.

**Ziele**

- Buchung in wenigen Minuten, ohne Pflicht zur Anmeldung
- Direkte Bezahlung (Apple Pay, Karte, Vorauskasse)
- Neukundengewinnung über Link, QR-Code und Weiterempfehlung
- Weniger Verwaltungsaufwand für das Team

**Leitprinzip:** Die Hürde für den Kunden muss so niedrig wie möglich sein.

## 2. Zielgruppe und Einzugsgebiet

| Thema | Festlegung |
| --- | --- |
| Zielgruppe | Besitzer von Häusern mit großen Grundstücken (viel Rasen, viel Hecke), die keine Zeit oder Lust auf Gartenarbeit haben |
| Problem heute | Gartenpflegefirmen zu beauftragen ist aufwendig, und wegen hoher Auslastung sind sie lange im Voraus ausgebucht |
| Kundengruppen | Version 1: Privatkunden. Gewerbekunden folgen später |
| Einzugsgebiet | Main-Taunus-Kreis, Hochtaunus-Kreis, Frankfurt |

*Tabelle 1: Zielgruppe und Einzugsgebiet*

Liegt die Adresse außerhalb des Einzugsgebiets, sieht der Kunde den Hinweis, dass der Service in seinem Ort noch nicht verfügbar ist.

## 3. Leistungen und Preise

### 3.1 Leistungsarten

Angeboten werden Gartenpflegeleistungen, für die kein Meisterbrief nötig ist.

| Art | Leistungen | Preis | Buchung |
| --- | --- | --- | --- |
| Katalogleistung | Heckenschnitt, Rasenmähen, Laubbeseitigung, Unkrautentfernung | automatisch berechnet (siehe 3.2) | direkt buchbar (siehe 4.1) |
| Sonstige Leistung | alles Weitere; der Kunde sieht eine kurze Liste mit Beispielen. [OFFEN] Beispiele @Anton | Angebot durch das Team (siehe 3.2.5) | nur Anfrage (siehe 4.1.5) |

*Tabelle 2: Leistungsarten*

### 3.2 Preis- und Zeitberechnung

Für alle Katalogleistungen gelten dieselben Grundregeln:

- **Preis:** Fläche bzw. Länge × Grundpreis je Einheit, zuzüglich prozentualer Aufschläge. Mehrere Aufschläge werden addiert.
- **Mindestpreis:** Jede gebuchte Leistung kostet mindestens 50 €. Liegt der berechnete Preis darunter, gilt der Mindestpreis. Beispiel: Heckenschnitt berechnet 30 €, Rasenmähen 120 €, zusammen 50 € + 120 € = 170 €.
- **Dauer:** Jede Leistung hat eine geschätzte Dauer. Sie wird mit dem Preis angezeigt und bestimmt, an welchen Tagen ein Termin frei ist (siehe 5).
- **Premium:** Der Aufpreis für das Premium-Paket kommt hinzu (siehe 3.3).
- **Erfassung:** In Version 1 gibt der Kunde alle Werte selbst ein, später helfen Satellitenbild und KI (siehe 4.2).

| Leistung | Einheit | Preisfaktoren | Details |
| --- | --- | --- | --- |
| Heckenschnitt | lfd. Meter | Höhe, zu schneidende Seiten, Verwilderung, Rückschnitt, Erreichbarkeit | siehe 3.2.1 |
| Rasenmähen | m² | Fläche (Preisstaffel), Zustand | siehe 3.2.2 |
| Laubbeseitigung | m² der Schwerpunktfläche | Laubmenge | siehe 3.2.3 |
| Unkrautentfernung | m² bzw. lfd. Meter je Bereich | Untergrund, Fläche oder Kante, Bewuchs | siehe 3.2.4 |

*Tabelle 3: Übersicht der Katalogleistungen*

#### 3.2.1 Heckenschnitt

**Preis:** Länge × Grundpreis je lfd. Meter (nach Höhe) × Anteil der zu schneidenden Seiten, zuzüglich Aufschlägen.

**Anteil der Seiten:** Eine Hecke hat drei Teile: Oberseite, Vorderseite und Rückseite. Jeder Teil zählt ein Drittel, der Grundpreis gilt für alle drei. Wird nur die Oberseite geschnitten, zahlt der Kunde ein Drittel; Oberseite und eine Seite zwei Drittel; alles drei Drittel.

| Höhe | Grundpreis je lfd. Meter |
| --- | --- |
| bis 0,8 m | 5 € |
| 0,8 bis 1,5 m | 7 € |
| 1,5 bis 2,0 m | 9 € |
| 2,0 bis 2,5 m | 11 € |
| 2,5 bis 3,5 m | 15 € |
| über 3,5 m | 22 € |

*Tabelle 4: Grundpreise Heckenschnitt*

| Aufschlag | Wert |
| --- | --- |
| Verwilderung | leicht: 0 %; mittel: +2 %; stark: +___ % |
| Starker Rückschnitt | +10 % |
| Erreichbarkeit eingeschränkt | +10 % |

*Tabelle 5: Aufschläge Heckenschnitt*

[OFFEN] Verwilderung mittel: wirklich 2 % oder 20 %? Und worin unterscheidet sich „stark verwildert“ von „starker Rückschnitt“? @Anton

**Beispiel:** 12 m Hecke, 1,2 m hoch, alle drei Teile, mittel verwildert, gut erreichbar: 12 × 7 € × 3/3 × 1,02 = 85,68 €.

**Dauer:** Zeitbedarf für 10 m Hecke mit allen drei Teilen, aufgerundet auf volle Stunden. Bei weniger Teilen anteilig [VORSCHLAG].

| Höhe | Zeit je 10 m |
| --- | --- |
| bis 1,5 m | 1 Std. |
| 1,5 bis 2,0 m | 1 Std. 40 Min. |
| 2,0 bis 3,0 m | 2 Std. 40 Min. |
| über 3,0 m | 3 Std. 30 Min. |

*Tabelle 6: Zeitbedarf Heckenschnitt*

[OFFEN] Die Höhenstufen für Preis und Zeit passen nicht ganz zusammen (Preis: 2,5 bis 3,5 m; Zeit: Grenze bei 3,0 m). Welche Zeit gilt für 2,5 bis 3,5 m? @Anton

#### 3.2.2 Rasenmähen

**Preis:** nach Preisstaffel. Zwischen zwei Stufen wird der Preis anteilig berechnet [VORSCHLAG]. Bei verwildertem Rasen kommen 15 % hinzu. Weitere Aufschläge gibt es nicht.

| Rasenfläche | Preis | Dauer |
| --- | --- | --- |
| 30 m² | 50 € (Mindestpreis) | 34 Min. |
| 50 m² | 50 € | 38 Min. |
| 75 m² | 75 € | 41 Min. |
| 100 m² | 90 € | 45 Min. |
| 150 m² | 120 € | 52 Min. |
| 250 m² | 180 € | 68 Min. |
| 400 m² | 225 € | 90 Min. |
| 600 m² | 285 € | 120 Min. |
| 1.000 m² | 405 € | 180 Min. |

*Tabelle 7: Preisstaffel und Dauer Rasenmähen*

[OFFEN] Preis und Dauer über 1.000 m²: weiter mit 0,30 € je m² oder nur auf Anfrage? Dauert verwilderter Rasen länger? @Anton

#### 3.2.3 Laubbeseitigung

**Preis:** Schwerpunktfläche × Preis je m² nach Laubmenge.

| Laubmenge | Preis je m² |
| --- | --- |
| wenig | 0,30 € |
| viel | 0,50 € |

*Tabelle 8: Preise Laubbeseitigung*

**Beispiel:** 300 m² mit viel Laub: 300 × 0,50 € = 150 €. 100 m² mit wenig Laub: 30 €, also Mindestpreis 50 €.

**Dauer:** bis 100 m² eine Stunde, je weitere angefangene 100 m² eine halbe Stunde mehr. Die Laubmenge ändert die Dauer nicht [VORSCHLAG].

#### 3.2.4 Unkrautentfernung

**Eingaben:** Der Kunde legt einen oder mehrere Bereiche an. Je Bereich wählt er den Untergrund und ob es eine Fläche oder eine Kante ist. Referenzbilder zeigen jede Variante (siehe 4.1.4).

**Preis:** je Bereich Größe × Grundpreis nach Untergrund und Form; bei viel Bewuchs zuzüglich Aufschlag [VORSCHLAG].

| Untergrund | Fläche (je m²) | Kante (je lfd. Meter) |
| --- | --- | --- |
| Rasen | ___ € | ___ € |
| Pflaster und Bordstein | ___ € | ___ € |
| Lose Steine (Kies, Schotter) | ___ € | ___ € |
| Aufschlag viel Bewuchs | +___ % |
| Zeitbedarf | ___ Min. je 10 m² bzw. 10 lfd. Meter |

*Tabelle 9: Preise und Zeitbedarf Unkrautentfernung*

#### 3.2.5 Sonstige Leistungen

Sonstige Leistungen haben keinen Festpreis. Das Team erstellt je Anfrage ein Angebot (siehe 4.1.5) und schätzt darin auch die Dauer.

**Preis:** geschätzte Arbeitszeit × Stundensatz, zuzüglich Material und Entsorgung nach Aufwand.

| Parameter | Wert |
| --- | --- |
| Stundensatz Team (2 Personen) | ___ € je Stunde |
| Material | nach Aufwand, Aufschlag +___ % |
| Entsorgung | ___ € je m³ |

*Tabelle 10: Preiswerte sonstige Leistungen*

[OFFEN] Alternative: Pauschalpreis je Auftrag nach Einschätzung des Teams. @Anton

### 3.3 Pakete: Basis und Premium

Nachdem der Kunde alle Leistungen zusammengestellt hat, wählt er einmal für den ganzen Auftrag ein Paket:

- **Basis:** die Leistungen selbst. Grünschnitt, Laub und Abfall bleiben beim Kunden.
- **Premium:** Das Team entfernt und entsorgt zusätzlich alles vollständig, gegen Aufpreis.

[OFFEN] Höhe des Premium-Aufpreises (z. B. Prozent auf den Auftrag oder je Leistung) und ob es Premium für alle Leistungen gibt. @Anton

### 3.4 Wiederkehrende Aufträge (Abo)

Regelmäßige Pflege, z. B. Rasenmähen alle zwei Wochen, soll später buchbar sein.

[OFFEN] Ob schon in Version 1, Intervalle, Rabatt und ob Zahlung und Rechnung je Termin oder gesammelt erfolgen.

## 4. Buchung (Kundensicht)

Die Buchung soll so einfach sein, dass ein Kunde ohne Anmeldung, Telefonat oder Besichtigung in wenigen Minuten verbindlich bucht. Er stellt seinen Auftrag Leistung für Leistung zusammen, sieht sofort Preis und Dauer, wählt Paket und Termin und bezahlt. Sonstige Leistungen fragt er an; gebucht wird erst, wenn er das Angebot annimmt.

### 4.1 Buchungsablauf

Bis einschließlich Schritt 7 ist keine Anmeldung nötig.

1. **Einstieg:** Kunde öffnet die Web-App über Link oder QR-Code, ohne Download.
2. **Adresse:** Kunde gibt seine Adresse ein, die App prüft das Einzugsgebiet (siehe 2).
3. **Leistung wählen:** Kunde wählt eine Katalogleistung oder „Sonstige Leistung anfragen“ (siehe 4.1.5).
4. **Angaben machen:** Kunde gibt die Werte für diese Leistung ein und lädt Fotos hoch (siehe 4.1.1 bis 4.1.4). Preis und Dauer erscheinen sofort.
5. **Weitere Leistung?** Ja: zurück zu Schritt 3. Nein: weiter.
6. **Übersicht:** Alle Leistungen mit Preis und Dauer. Kunde wählt das Paket (siehe 3.3) und kann „Infos für das Team“ schreiben, z. B. zu Zugang und Gartentor.
7. **Termin:** Kunde wählt einen Termin (siehe 5).
8. **Konto oder Gast:** „Anmelden oder Registrieren“ oder „Weiter als Gast“ (siehe 11).
9. **Bestätigen:** Hinweis, dass bei falschen Angaben Zusatzkosten anfallen können; AGB und Widerrufsbelehrung; Häkchen für den Beginn vor Ablauf der Widerrufsfrist (siehe 7.1).
10. **Bezahlen:** sofort oder Zahlungsmittel hinterlegen (siehe 6).
11. **Fertig:** Die Buchung ist sofort verbindlich, eine Freigabe durch das Team gibt es in Version 1 nicht. Der Kunde erhält eine Bestätigung per E-Mail (siehe 10).

#### 4.1.1 Eingaben Heckenschnitt

Der Kunde legt jede Hecke einzeln an, weil Höhe und Zustand verschieden sein können. Preis und Dauer werden addiert.

| Feld | Eingabe | Werte | Pflicht |
| --- | --- | --- | --- |
| Bezeichnung | Freitext | z. B. „Hecke zur Straße“ | nein |
| Länge | Zahl | lfd. Meter | ja |
| Höhe | Auswahl | 6 Stufen (siehe 3.2.1) | ja |
| Zu schneidende Seiten | Mehrfachauswahl | Oberseite, Vorderseite, Rückseite | ja |
| Verwilderung | Auswahl mit Referenzbild | leicht, mittel, stark | ja |
| Starker Rückschnitt | Ja/Nein | | ja |
| Erreichbarkeit | Auswahl | gut, eingeschränkt (siehe 4.2) | ja |
| Fotos | Upload | mindestens 1 Foto der ganzen Hecke | ja |

*Tabelle 11: Eingaben Heckenschnitt (je Hecke)*

#### 4.1.2 Eingaben Rasenmähen

| Feld | Eingabe | Werte | Pflicht |
| --- | --- | --- | --- |
| Rasenfläche | Zahl | m², Summe aller Teilflächen | ja |
| Zustand | Auswahl mit Referenzbild | normal, verwildert | ja |
| Fotos | Upload | mindestens 1 Foto der Rasenfläche | ja |

*Tabelle 12: Eingaben Rasenmähen*

#### 4.1.3 Eingaben Laubbeseitigung

| Feld | Eingabe | Werte | Pflicht |
| --- | --- | --- | --- |
| Schwerpunktfläche | Zahl | m² (siehe 4.2) | ja |
| Laubmenge | Auswahl mit Referenzbild | wenig, viel | ja |
| Fotos | Upload | mindestens 1 Foto der Fläche | ja |

*Tabelle 13: Eingaben Laubbeseitigung*

#### 4.1.4 Eingaben Unkrautentfernung

Der Kunde legt einen oder mehrere Bereiche an.

| Feld | Eingabe | Werte | Pflicht |
| --- | --- | --- | --- |
| Untergrund | Auswahl mit Referenzbild | Rasen, Pflaster und Bordstein, lose Steine | ja |
| Form | Auswahl mit Referenzbild | Fläche, Kante | ja |
| Größe | Zahl | m² bei Fläche, lfd. Meter bei Kante | ja |
| Bewuchs | Auswahl mit Referenzbild | wenig, viel | ja |
| Fotos | Upload | mindestens 1 Foto je Bereich | ja |

*Tabelle 14: Eingaben Unkrautentfernung (je Bereich)*

#### 4.1.5 Anfrage sonstige Leistung

1. Kunde beschreibt seinen Wunsch, lädt Fotos hoch und gibt Kontaktdaten an.
2. Er erhält eine Eingangsbestätigung per E-Mail.
3. Das Team schickt aus der Admin-Ansicht ein Angebot mit Preis (siehe 12).
4. Kunde nimmt es mit einem Klick an; danach geht es weiter ab Schritt 7 des Buchungsablaufs (siehe 4.1).

| Feld | Eingabe | Werte | Pflicht |
| --- | --- | --- | --- |
| Beschreibung | Freitext, auch per Diktat | Was soll gemacht werden? | ja |
| Fotos | Upload | empfohlen | nein |
| Wunschzeitraum | Freitext | z. B. „vor Ostern“ | nein |
| Kontaktdaten | Formular oder Kundenkonto | wie Gastbuchung (siehe 11) | ja |

*Tabelle 15: Eingaben Anfrage*

- **Gemischter Auftrag:** Katalogleistungen werden sofort gebucht, die Anfrage läuft getrennt. Nimmt der Kunde das Angebot an, wird beides am selben Termin erledigt.
- [OFFEN] Wie lange gilt ein Angebot (z. B. 14 Tage)? @Anton

### 4.2 Regeln für die Angaben des Kunden

- **Erfassung:** In Version 1 gibt der Kunde Fläche bzw. Länge und Stufen selbst ein. Später helfen Satellitenbild und KI (siehe 16).
- **Referenzbilder:** Jede Stufe (z. B. Laubmenge wenig oder viel) hat ein Referenzbild im einheitlichen Illustrationsstil, damit alle Kunden nach demselben Maßstab schätzen.
- **Hilfe beim Schätzen:** [VORSCHLAG] Zu jeder Flächen- und Längenangabe zeigt die App einen kurzen Hilfetext, z. B. „Länge × Breite in Metern“.
- **Schwerpunktfläche:** Bei Laub gibt der Kunde nur die Fläche an, auf der das meiste liegt. Kleinere Bereiche außerhalb erledigt das Team mit.
- **Erreichbarkeit:** wird nur beim Heckenschnitt abgefragt. „Eingeschränkt“ heißt z. B. nur über Beete oder Treppen erreichbar oder Hanglage. [OFFEN] Genaue Definition @Anton
- **Fotos:** Das Team prüft damit die Angaben (siehe 8). Später schätzt eine KI daraus Zustand und Aufwand.
- [OFFEN] Höchstwerte, ab denen nur eine Anfrage möglich ist (z. B. sehr lange Hecken, sehr große Flächen) @Anton

## 5. Termine und Kapazität

- **Verfügbarkeiten:** Das Team stellt in der Admin-Ansicht ein, an welchen Tagen und zu welchen Zeiten es arbeitet.
- **Vorschlag:** Die App schlägt den nächstmöglichen Termin vor.
- **Kalender:** Alternativ wählt der Kunde aus den nächsten 30 Tagen. Ein Tag ist grün, wenn genug Zeit für die Dauer dieses Auftrags frei ist, sonst rot.
- **Wunschtermin:** Passt kein Tag, fragt der Kunde einen Wunschtermin an; das Team bestätigt oder lehnt ab.
- **Uhrzeit:** [VORSCHLAG] Der Kunde wählt nur den Tag. Das Team plant die Uhrzeit nach Route und nennt am Vortag ein Zeitfenster. Das passt zur Ausführung ohne Kundenkontakt.
- [OFFEN] Puffer für die Anfahrt zwischen zwei Aufträgen.

## 6. Zahlung

Abwicklung über einen Zahlungsdienstleister (Stripe). Der Kunde wählt:

| Zahlungsweise | Ablauf |
| --- | --- |
| Sofort zahlen | Apple Pay, Karte oder Vorauskasse per Überweisung bei der Buchung |
| Nach der Arbeit zahlen | Kunde hinterlegt Karte oder Apple Pay. Abgebucht wird, wenn das Team den Auftrag als erledigt markiert |

*Tabelle 16: Zahlungsweisen*

[OFFEN] Frist für den Zahlungseingang bei Vorauskasse; eventuell kleiner Rabatt für Sofortzahlung.

## 7. Widerruf, Stornierung und Ausfälle

### 7.1 Widerrufsrecht

Privatkunden haben bei Online-Buchung ein gesetzliches Widerrufsrecht von 14 Tagen; die App belehrt darüber. Der Kunde stimmt per Häkchen zu, dass die Arbeit vor Ablauf der Frist beginnt. Nach vollständiger Ausführung erlischt sein Widerrufsrecht. Ohne diese Zustimmung könnte er nach der Arbeit widerrufen und den vollen Preis zurückverlangen.

### 7.2 Stornierung durch den Kunden

Kunden mit Konto stornieren in ihrer Buchungsübersicht, Gäste über den Link aus der Bestätigungsmail.

[OFFEN] Eigene Stornoregel, z. B. kostenlos bis 48 Stunden vor dem Termin, danach Gebühr.

### 7.3 Ausfall durch das Team

- Ausfälle (Wetter, Krankheit) sind selten. Der Kunde wird frühzeitig informiert und wählt einen neuen Termin oder tritt kostenlos zurück.
- Bei Rücktritt wird Bezahltes erstattet; ein nur hinterlegtes Zahlungsmittel wird nicht belastet.
- Kurzfristige Absagen meldet das Team zusätzlich persönlich (Anruf, WhatsApp).

## 8. Ausführung und Abschluss

- **Fotos prüfen:** Das Team sichtet die Kundenfotos vor dem Termin und meldet sich bei Abweichungen vorher beim Kunden.
- **Ausführung** möglichst ohne Kontakt zum Kunden.
- **Vorher-Nachher-Fotos:** Das Team fotografiert in der App. Die Fotos dienen als Nachweis und gehen mit der Rechnung an den Kunden.
- **Mehraufwand:** Kleine Abweichungen erledigt das Team mit. Bei deutlicher Fehleinschätzung spricht es mit dem Kunden; Zusatzkosten regeln die AGB (siehe 15). [OFFEN] Wie Mehraufwand abgerechnet wird.
- **Abschluss:** Das Team markiert den Auftrag als erledigt. Bei Zahlung nach der Arbeit löst das die Abbuchung aus.

## 9. Rechnungen

Ersetzt die heutige manuelle Erstellung über Google Sheets.

1. Nach der Ausführung erstellt die App die Rechnung automatisch aus den Buchungsdaten, mit fortlaufender Rechnungsnummer und allen Pflichtangaben.
2. Das Team erhält eine Benachrichtigung, prüft die Rechnung und gibt sie frei.
3. Danach geht sie mit den Vorher-Nachher-Fotos per E-Mail an den Kunden und liegt im Kundenkonto.

## 10. Benachrichtigungen

| Anlass | Empfänger | Kanal in Version 1 |
| --- | --- | --- |
| Buchungsbestätigung (für Gäste mit Link zum Ansehen und Stornieren) | Kunde | E-Mail |
| Angebot zu einer Anfrage, Antwort auf Wunschtermin | Kunde | E-Mail |
| Erinnerung vor dem Termin | Kunde | E-Mail |
| Ausfall oder Terminänderung | Kunde | E-Mail, kurzfristig zusätzlich persönlich |
| Rechnung mit Vorher-Nachher-Fotos | Kunde | E-Mail |
| Neue Buchung oder Anfrage, Rechnung zur Prüfung | Team | Push oder E-Mail |

*Tabelle 17: Benachrichtigungen*

Push-Nachrichten funktionieren auf dem iPhone nur, wenn die Web-App auf dem Homescreen liegt. Für das Team ist das machbar, Kunden bekommen deshalb E-Mails.

## 11. Kundenkonto und Gastbuchung

**Kundenkonto**

- Registrierung und Anmeldung; angemeldet bleiben auf dem eigenen Gerät
- Gespeicherte Adresse und Gartenflächen für Folgebuchungen
- Übersicht der Buchungen mit Status und Stornierung
- Rechnungen zum Abruf

**Gastbuchung**

- Der Gast gibt Name, E-Mail, Telefonnummer und Adresse an.
- Per E-Mail erhält er einen Link, um die Buchung anzusehen oder zu stornieren.
- Auf der Bestätigungsseite kann er mit einem Klick ein Passwort setzen; die Buchung wird über die E-Mail-Adresse mit dem neuen Konto verknüpft.

## 12. Admin-Ansicht (Team)

Eine gemeinsame Admin-Ansicht für beide Teammitglieder, mit zwei eigenen Logins und gleichen Rechten. Das Team arbeitet immer zu zweit, eine Aufteilung der Aufträge ist nicht nötig.

**Funktionen**

- Verfügbarkeiten pflegen (siehe 5)
- Kalender und Liste aller Aufträge
- Auftragsdetails: Adresse, Leistungen mit allen Angaben, Paket, Fotos, Infos für das Team, Kontaktdaten
- Anfragen bearbeiten: Angebot senden, Wunschtermin bestätigen oder ablehnen (siehe 4.1.5)
- Ausfall melden (siehe 7.3)
- Vorher-Nachher-Fotos hochladen, Auftrag als erledigt markieren (siehe 8)
- Rechnungen prüfen und freigeben (siehe 9)

| Bereich | Status |
| --- | --- |
| Auftrag | angefragt, Angebot gesendet, gebucht, verschoben, storniert, erledigt |
| Zahlung | offen, hinterlegt, bezahlt, erstattet |
| Rechnung | zur Prüfung, versendet |

*Tabelle 18: Status von Auftrag, Zahlung und Rechnung*

## 13. Neukundengewinnung

- Einstieg per Link und QR-Code, z. B. auf Flyern oder dem Firmenwagen.
- Neukunden kommen heute vor allem über Empfehlungen in der Nachbarschaft. Jeder Kunde erhält nach dem Auftrag einen persönlichen Empfehlungslink. Das Team sieht, wer wen geworben hat.
- [OFFEN] Belohnung für Empfehlungen und ob schon in Version 1.

## 14. Übergreifende Anforderungen

- Für das Smartphone optimiert und schnell ladend
- Oberfläche auf Deutsch
- Spracheingabe in Freitextfeldern über die Diktierfunktion der Handytastatur

## 15. Rechtliches

Vor dem Start mit echten Kunden zu klären:

- Impressum und Datenschutzerklärung
- AGB, u. a. Zusatzkosten bei falschen Angaben, Reklamation, Stornoregel
- Widerrufsbelehrung und Zustimmung zum vorzeitigen Beginn (siehe 7.1)
- Einwilligung zum Hochladen der Gartenfotos
- Prüfung durch einen Anwalt oder mit einem Rechtstext-Generator

## 16. Abgrenzung: nicht in Version 1

- Native App im App Store (zunächst Web-App)
- Eigener Ablauf für Gewerbekunden
- Unterstützung bei der Erfassung: Einzeichnen auf dem Satellitenbild, KI-Auswertung der Fotos, Spracheingabe mit KI
- Preisfreigabe durch das Team (wird nach der Testphase neu bewertet)
- Automatische SMS oder WhatsApp, Push-Nachrichten für Kunden
- Aufteilung der Aufträge im Team
