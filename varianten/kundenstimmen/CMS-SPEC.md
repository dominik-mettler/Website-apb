# CMS-Spezifikation «Kundenstimme» (für die CMS-Session)

Ziel: Im CMS (`cms.html` / `assets/js/cms.js`) pro Projekt eine Kundenstimme erfassen. Datenformat: `DATENSTRUKTUR.md`.
Englisch: `ENGLISCH.md`. Darstellung (Vorschau): `varianten/kundenstimmen/index.html`. **Diese Session baut nichts ins CMS ein.**

## Ort im CMS
Projekt bearbeiten → neuer Abschnitt **«Kundenstimme»** unter «Beschreibung». Standard: eingeklappt, Text «Keine Stimme erfasst».
Gespeichert als `projekte.<id>.stimme` in `assets/data/cms.json`.

## Felder und Pflichtangaben

| Feld (Beschriftung im CMS) | Eingabe | Pflicht |
|---|---|---|
| Art | Auswahl: «Zitat» · «Sachliche Projektaussage (öffentliche Bauherrschaft)» · «Nur Referenzauskunft auf Anfrage» | immer |
| Wortlaut (Deutsch) | mehrzeilig, Zeichenzähler, Hinweis bei > 300 Zeichen | Zitat, Sachaussage |
| Name | Text | Zitat |
| Name anzeigen | Schalter (Standard: an) | – |
| Funktion | Text | Zitat, Sachaussage |
| Organisation | Text, vorbelegt mit «Bauherr» aus den Fakten | immer |
| Porträtfoto | Bild-Upload (1:1, wird wie Projektbilder verkleinert, Ablage `assets/img/stimmen/<id>.webp`) | nein |
| Englisch | Auswahl: «Freigegebene Übersetzung» (öffnet Textfeld) · «Deutsch zeigen mit Hinweis» · «Auf Englisch nicht zeigen» | immer |
| Datum der Freigabe | Datum | immer |
| **Einwilligung liegt schriftlich vor** | Haken, Standard **aus** | zum Veröffentlichen |
| Sichtbar | Schalter | – |
| Zusätzlich zeigen auf | Mehrfachauswahl: Startseite, Schulbau, Wohnungsbau, Öffentliche Bauten, Umbau & Sanierung | nein |

## Regeln (müssen im CMS erzwungen werden)
1. **Speichern nur mit Haken.** Ohne «Einwilligung liegt schriftlich vor» + Freigabedatum lässt sich der Abschnitt nicht speichern
   (Meldung: «Bitte zuerst die schriftliche Einwilligung einholen. Entwürfe nicht im CMS ablegen – die Daten sind öffentlich einsehbar.»).
   Grund: `cms.json` liegt im öffentlichen Repo; auch ausgeblendete Entwürfe wären lesbar.
2. Pflichtfelder je Art wie oben; fehlt etwas → Feld markieren, Speichern gesperrt, Meldung nennt das Feld.
3. Foto nur zulassen, wenn gesetzt (kein Platzhalterbild, keine Bilder aus dem Netz).
4. **Widerruf:** Knopf «Stimme widerrufen – entfernen». Löscht `stimme` vollständig aus `cms.json` (nicht nur ausblenden)
   und das Porträtfoto. Bestätigungsdialog mit Projektname. Danach Bau/Veröffentlichung wie gewohnt; Ziel: offline innert 5 Arbeitstagen
   (Zusage im Einwilligungsformular). Hinweis: Im Git-Verlauf bleibt der alte Stand erhalten → bei ausdrücklichem Wunsch Verlauf bereinigen (Entwickler).
5. «Sichtbar» aus = vorübergehend ausblenden (Daten bleiben).
6. Wortlaut wird nicht automatisch übersetzt (nicht in `FELDER` von `tools/cms_uebersetzen.py`).
7. Übersicht: in der Projektliste kleines Kennzeichen «Stimme» bei Projekten mit sichtbarer Stimme.

## Build (Hinweis für die Umsetzung, gehört nicht ins CMS)
- `tools/projekte_einbauen.py` → `_cms_anwenden`: `if 'stimme' in c: p['stimme'] = c['stimme']`.
- Ausgabe nur bei `einwilligung and sichtbar and freigabe` (siehe `DATENSTRUKTUR.md`), keine Sterne, kein `AggregateRating`.
