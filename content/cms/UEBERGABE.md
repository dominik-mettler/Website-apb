# CMS – Übergabe zum Zusammenführen

Branch: `claude/adoring-cori-0lwvx2` (Stand 19.12.2026). Enthält **nur Quelldateien** – keine gebauten Seiten, kein `data.js`,
`i18n-en.js`, `sitemap.xml`. Nach dem Zusammenführen einmal bauen (Befehl aus `CLAUDE.md`) und pushen.
Probe-Zusammenführung mit `claude/apb-website-redesign-jmiwyv` (Stand edf0e9b): **konfliktfrei**.
Anleitung fürs Büro: `content/cms/ANLEITUNG.md`. Frühere Notiz (Aktuell/Stellen): `varianten/cms/ZUSAMMENFUEHREN.md`.

## Was das CMS jetzt kann
- **Sicherheit:** GitHub-Schlüssel nur in `sessionStorage` (alter `localStorage`-Eintrag wird gelöscht), Formatprüfung, nie in Code/Logs.
  Ziel-Branch für Tests (gelber Balken «Testmodus»). Login apb/apb110 bleibt Sichtschranke – so in der Anleitung beschrieben.
- **Nichts geht kaputt:** Prüfung vor dem Veröffentlichen (Fehler sperren den Knopf); vor dem Schreiben wird der aktuelle Stand geholt und
  Feld für Feld zusammengeführt – gleiche Felder → Entscheid «Neuere Fassung übernehmen / Meine Fassung behalten», nie still überschrieben.
  Frühere Veröffentlichungen: «Diese Version wiederherstellen» (als Entwurf). Baustatus läuft / online / fehlgeschlagen, «Live ansehen».
- **Projekte:** neu anlegen, löschen (nur neue, Bestätigung mit Namen), Reihenfolge, Kategorien, Status, Fakten, Beschrieb, Nachweise,
  **Beteiligte** inkl. Projektleitung, **Standort per Karte** (Klick/Nadel ziehen, swisstopo) oder Adresssuche, Auswahl/Startseite,
  **Suchmaschinen** (Titel, Beschreibung, Vorschaubild, Zeichenzähler, Google-Vorschau).
- **Bilder/Pläne:** Zuschnitt, Reihenfolge per Ziehen, Bildunterschrift, **Alt-Text** (Pflicht bei neuen Fotos, mit Hilfe), **Planart**.
  WebP + `-s.webp` entstehen beim Bau (Pillow in `projekte_einbauen.py`), nicht im Browser.
- **Englisch Feld für Feld:** «Vorschlag (automatisch)» / «von Hand». Von Hand Übersetztes ersetzt DeepL nie (`en._hand`, `en_hand`);
  bei geändertem Deutsch: «Deutsch geändert – Englisch prüfen» + Hinweis in der Prüfung.
- **Vorschau Desktop/Handy** im Fenster (echte Seite mit Entwurf, `?cms=1`).
- **Neue Bereiche:** Aktuell, Stellen/Lehrstelle, **Büro** (Team mit Porträt, Telefon/Fax/E-Mail mit Prüfung), **Kennzahlen** der Startseite.
- **Bedienung:** Tabs per Pfeiltasten, sichtbarer Fokus, Fokus bleibt im Dialog, Esc schliesst, Beschriftungen für Bildschirmleser,
  Pflichtfelder beim Verlassen geprüft, kein Datenverlust beim Schliessen/Neuladen, Warnung beim Schliessen während des Veröffentlichens.

## Geänderte Dateien
| Datei | Art | Änderung |
|---|---|---|
| `assets/js/cms.js` | CMS | Hauptarbeit (alle Punkte oben) |
| `assets/css/cms.css` | **neu** | nur von `cms.html` geladen |
| `tools/cms_inhalte.py` | **neu** | Meldungen, Stellen, Lehre, Team, Kennzahlen, Kontakt-Ersetzungen, Englisch dazu |
| `assets/css/style.css` | **gemeinsam** | 1 Zeile: `.badge.offen` nach `.badge.open::before` |
| `assets/js/main.js` | **gemeinsam** | Projektseite: `p.alt` (Alt-Texte), `p.seo` (Titel/Beschreibung); CMS-Vorschau übernimmt team/seo/alt; Nachweise nur https |
| `tools/build.py` | gemeinsam | Aktuell/Karriere/Team/Kennzahlen aus `cms_inhalte`; `page()` ersetzt Telefon/E-Mail aus dem CMS; `#cms-std` in cms.html |
| `tools/englisch.py` | gemeinsam | Wörterbuch um CMS-Texte, Lehrstellen- und Kontakt-Ersetzungen; Pläne/Rollen/SEO/Alt über CMS-Übersetzungen |
| `tools/seo.py` | gemeinsam | SEO-Titel/Beschreibung/Vorschaubild aus dem CMS; `</` in JSON-LD maskiert; llms.txt mit Kontakt-Ersetzung |
| `tools/projekte_einbauen.py` | gemeinsam | team/seo/alt aus dem CMS; Bildpfade nur unter `assets/img/` (kein `..`); Porträts/Meldungsbilder → Web-Grössen |
| `tools/cms_uebersetzen.py` | CI | Hand-Übersetzungen überspringen; Alt, Pläne, Rollen, SEO, Meldungen, Stellen, Team, Kennzahlen; DeepL-Ausfall bricht den Bau nicht ab |
| `content/cms/tests/*` | Tests | Playwright-Tests + GitHub-Nachbildung, siehe `LIESMICH.md` |

Ohne CMS-Daten sind `index.html`, `buero.html`, `kontakt.html`, `aktuell.html` (DE/EN) byte-gleich wie vorher; einzig «Karriere»
ändert sich durch den Fix der «.»-Überschriften (siehe ältere Notiz).

## Testergebnisse (lokal, 1280 und 375 px)
| Test | Ergebnis |
|---|---|
| `test.js` (Entwurf, Bilder, Prüfung, Nachführen) | 7/7 |
| `test2.js` (Aktuell, Stellen, Lehre) | 17/17 |
| `entest.js` (Englisch Feld für Feld, Zusammenführen, Listen umsortieren) | 24/24 |
| `bildtest.js` (Alt-Text, Planart, Löschen mit Namen) | 20/20 |
| `projtest.js` (Beteiligte, Karte, SEO + Google-Vorschau) | 24/24 |
| `vorschautest.js` (Desktop/Handy) | 12/12 |
| `buerotest.js` (Team, Porträt, Kontakt, Kennzahlen) | 28/28 |
| `bedientest.js` (Tastatur, Fokus, Pflichtfelder, Neuladen) | 22/22 |
| `xss.js`, `xss2.js seite` (Schadcode in allen Feldern, CMS + gebaute Seiten DE/EN) | keine Ausführung |
| `pubtest.js` / `pubtest2.js` / `pubtest3.js` (Veröffentlichen gegen GitHub-Nachbildung, fremde Änderungen, Konflikte) | 10/10, 6/6, 7/7 |
| Bau-Proben mit Testdaten (Alt, SEO, Team, Kontakt, Kennzahl, Beteiligte): DE und EN korrekt, fehlende Übersetzungen 0 | ok |
| DeepL-Simulation: Hand-Übersetzung bleibt, Automatik wird erneuert, «neu übersetzen» greift; DeepL-Ausfall → Bau läuft weiter | ok |

Echtes Veröffentlichen über die GitHub-API konnte aus dieser Umgebung nicht laufen (Schreibzugriff über den Proxy gesperrt);
geprüft wurde mit der Nachbildung, das Ergebnis per `git push` auf `claude/cms-test`. **Auf der Live-Seite ist von dieser Runde noch nichts geprüft.**

## Sicherheitsprüfung (eigenes Review: cms.js, Build-Skripte, Workflow)
- Behoben: Bildpfade aus `cms.json` konnten in CI Dateien ausserhalb von `assets/img` lesen/schreiben → nur noch `assets/img/…` ohne `..`.
- Behoben: DeepL-Fehler liess den Workflow-Schritt scheitern → Seite wurde nicht gebaut. Jetzt Meldung ohne Schlüssel, Bau läuft weiter.
- Geprüft: Token nie in Logs/Dateien; DeepL-Schlüssel nur als `secrets.DEEPL_KEY` im Übersetzungsschritt, Fehlermeldungen ohne Schlüssel;
  alle neuen Felder maskiert (CMS, Vorschau, gebaute Seiten, JSON-LD); ungültige Porträt-/Vorschaubild-Pfade → Platzhalter bzw. Standard;
  CSP `img-src 'self' data: blob:` verhindert fremde Bilder.
- Bekannt, nicht änderbar ohne Server: Login ist nur Sichtschranke; wer den Schlüssel hat, kann ins Repository schreiben (deshalb fein eingegrenzt).

## Offen
- `content/tests/BEFUNDE.md` existiert auf keinem Branch – keine Befunde der Testerin abzuarbeiten.
- Englisch-Schlüssel für Listen sind positionsbezogen (`desc.2.1`, `alt.3`). Beim Umsortieren und Löschen im CMS wandern sie mit (`enMit`).
  Ändert eine andere Person gleichzeitig die Reihenfolge, kann beim Zusammenführen eine Übersetzung beim falschen Eintrag landen; die Prüfung meldet dann «Englisch prüfen».
- Adresse des Büros ist nicht im CMS (ändert sich nur bei Umzug; viele feste Texte, Karte).
- Der Workflow baut nur `claude/apb-website-redesign-jmiwyv`; im Testmodus gibt es deshalb keinen Baustatus.
- Aus der älteren Notiz: `chronik.html` nennt «August 2028» fest; Referenznummer steht auch im Stellentext;
  sobald `aktuell`/`stellen`/`buero` in `cms.json` stehen, gelten `content/aktuell.py`, `tools/jobs.json` bzw. die Standardliste nicht mehr.

## Einmalig einrichten (Dominik)
Siehe `content/cms/ANLEITUNG.md`, Abschnitt «Einmalig einzurichten»: fein eingegrenzter Schlüssel nur für dieses Repository
(Contents: Read and write, Actions: Read-only) und Secret `DEEPL_KEY`.

## Hinweise fürs Zusammenführen
1. `git merge origin/claude/adoring-cori-0lwvx2` in jmiwyv (Probe: konfliktfrei).
2. Bauen (Befehl aus `CLAUDE.md`), dann `git status`: nur gebaute Dateien ändern sich; «fehlende Übersetzungen: 0» prüfen.
3. Nach dem Push auf der Live-Seite: `node content/cms/tests/test.js https://dominik-mettler.github.io/Website-apb/` und CMS einmal öffnen.
4. Falls in `tools/build.py` parallel an Karriere/Büro/Startseite-Kennzahlen gearbeitet wurde: meine Fassung nehmen und die Änderung
   in `tools/cms_inhalte.py` (Standardlisten `TEAM_STD`, `KENNZAHLEN_STD`, Stellen) nachtragen.

## Letzter Durchgang (21.12.2026)
- Live geprüft (1280/375): Login inkl. falsches Passwort, Projekt bearbeiten → Entwurf, Foto-Upload mit Zuschnitt und Alt-Pflicht,
  Schlüssel nur in `sessionStorage`, Veröffentlichen mit ungültigem Schlüssel → klare Meldung, Entwurf bleibt; GitHub-API dabei abgefangen (keine Schreibzugriffe), kein Überlauf, keine JS-Fehler.
- Behoben: Meldungen standen oben im CMS (`style.css`, absolut) – nach Scrollen unsichtbar, auf dem Handy über den Tabs. Jetzt in `cms.css` fest am unteren Rand.
- Meldungen präzisiert (Speicher voll, Bild nicht lesbar, falsche Entwurfsdatei, Projekt schon in der Liste, Schlüssel fehlt).
- Für die Haupt-Session (nicht `cms*`, daher nicht geändert): Login-Text in `tools/build.py` (Zeile ~811) nennt nur «Projekte, Bilder, Pläne und Startseite»
  und «Testversion» – heute auch Aktuell, Stellen, Büro. Vorschlag: «Projekte, Aktuell, Stellen, Büro und Startseite bearbeiten. Zugangsdaten erhalten Sie von apb architekten.» («Testversion» nur streichen, wenn Dominik das so will.)
