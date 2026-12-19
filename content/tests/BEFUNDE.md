# Testbefunde Website apb architekten ag

Stand 19.12.2026 (Nachtrag Uster-BZO 06:10) · Commit `4cb197b` (gleicher Stand wie `claude/apb-website-redesign-jmiwyv`)
Lokal: frisch gebaut nach `CLAUDE.md`, Abweichung zum Repo nur `sitemap.xml` (lastmod). Live: https://dominik-mettler.github.io/Website-apb/
Werkzeuge: Playwright/Chromium (375, 768, 900, 1280 px, iPhone 13, iPad Mini/Pro emuliert), axe-core 4 (WCAG 2.0/2.1/2.2 A/AA), ÖREB-Kataster ZH (JSON), BZO-PDFs von oerebdocs.zh.ch.
Punkte aus `content/OFFENE-PUNKTE.md` (z. B. fehlende Projektbeschriebe, Referenzblätter, englisches Gegenlesen) sind hier nicht wiederholt.

---

## Kritisch

### K1 · Handy-/Tablet-Menü lässt sich nicht mehr schliessen
- **Bereich:** Kopfzeile, alle Seiten · DE + EN · 375 px, 768 px (iPad Mini), 900 px
- **Schritte:** Seite öffnen → Menü-Knopf (☰) antippen → Menü ist offen → nochmals auf den Knopf (jetzt ×) tippen.
- **Erwartet:** Menü schliesst sich; Logo und × bleiben oben sichtbar.
- **Tatsächlich:** Die Menüfläche `.menu` (z-index 60) liegt über der Kopfzeile `.site-header` (z-index 50). Oben ist nur schwarze Fläche, das × ist verdeckt und nicht antippbar (`elementFromPoint` auf dem Knopf liefert `DIV.menu`). Schliessen geht nur mit Esc (Tastatur), mit einem Menülink oder mit «Zurück» im Browser.
- **Lokal und live** reproduziert.
- **Vorschlag:** Kopfzeile bei `body.menu-open` über das Menü legen (z-index höher als `.menu`) oder im Menü einen eigenen Schliessen-Knopf einbauen.

---

## Mittel

### M1 · Galerie und Pläne auf Projektseiten nicht per Tastatur erreichbar
- **Bereich:** alle 47 Projektseiten · DE + EN · alle Breiten
- **Schritte:** Projektseite (z. B. `projekt-333-…`) öffnen und mit Tab durchgehen.
- **Erwartet:** Jedes Bild und jeder Plan ist fokussierbar und öffnet mit Enter die Vergrösserung.
- **Tatsächlich:** Die Tab-Reihenfolge springt vom 3D-Knopf direkt zu den Beteiligten. `figure` in `.gallery` und `.p-plans` haben weder `tabindex` noch Button/Link. Vergrössern geht nur mit der Maus.
- **Lokal und live**
- **Vorschlag:** Bilder in `<button>` packen oder `tabindex="0"` mit Enter/Leertaste-Handler.

### M2 · Bildvergrösserung: Fokus geht nicht in den Dialog und kommt nicht zurück; EN-Beschriftung deutsch
- **Bereich:** Lightbox der Projektseiten · DE + EN · 1280 px
- **Schritte:** Bild anklicken → Vergrösserung ist offen → Esc.
- **Erwartet:** Beim Öffnen liegt der Fokus im Dialog (z. B. auf «Schliessen»). Nach Esc steht der Fokus wieder auf dem angeklickten Bild.
- **Tatsächlich:** Nach dem Öffnen und nach Esc liegt der Fokus auf `body`. Pfeiltasten und Esc funktionieren. Auf allen EN-Seiten heisst der Dialog weiter `aria-label="Bildergalerie"` (62 Seiten). Die Knöpfe sind übersetzt.
- **Lokal und live**
- **Vorschlag:** Fokus beim Öffnen auf den Schliessen-Knopf setzen und Auslöser merken. Das Label übersetzen («Image gallery»).

### M3 · Suche ohne Tippfehlertoleranz
- **Bereich:** Seitensuche (Lupe) und Suchfeld auf `projekte.html` · DE + EN
- **Schritte / Ergebnisse:**
  - «Flamingo» → 1 Treffer; «Flamingi» → «Keine Treffer»
  - «Kinderhospitz» → 0 (richtig: Kinderhospiz)
  - «Usetr» → 0 (richtig: Uster, 42 Projekte)
  - «schulhuas» → 16, aber nur weil das Synonym «schul…» greift, nicht wegen Fehlertoleranz
  - Projektnummer «333»: Seitensuche findet das Projekt, das Suchfeld auf `projekte.html` liefert 0 Treffer.
- **Erwartet:** Ein vertauschter oder fehlender Buchstabe findet trotzdem den Treffer (Anforderung «Tippfehlertoleranz»). Die Nummer findet man auch in der Übersicht.
- **Tatsächlich:** `suchTreffer()` in `main.js` prüft nur Teilstrings mit Endungs-Kürzung und Synonymen. Es gibt keinen Ähnlichkeitsvergleich, und die Projektnummer fehlt im Suchtext.
- **Lokal und live**
- **Vorschlag:** Einfache Ähnlichkeitssuche (Damerau-Levenshtein ≤ 1 ab 5 Zeichen) und `p.nr` in den Suchtext aufnehmen.

### M4 · Startseite: nach Klick auf die Lupe steht der Cursor nicht im Suchfeld
- **Bereich:** `index.html` · DE · 1280 px
- **Schritte:** Startseite → Lupe anklicken → sofort tippen.
- **Erwartet:** Text erscheint im Suchfeld (so ist es auf `projekte.html`, `en/buero.html` u. a.).
- **Tatsächlich:** Der Fokus bleibt auf dem Lupen-Knopf, das Tippen geht ins Leere. Man muss erst ins Feld klicken. Taste «/» funktioniert.
- **Lokal und live** (nur Startseite)
- **Vorschlag:** Prüfen, was auf der Startseite den Fokus zurückholt (Hero-Slideshow/Intro). Den Fokus erst nach der Einblendung setzen (`transitionend`).

### M5 · Hero-Slideshow der Startseite: kein Pause-Knopf, läuft auch bei «Bewegung reduzieren»
- **Bereich:** `index.html` · DE + EN · alle Breiten
- **Schritte:** Startseite öffnen, 9 s warten (auch mit `prefers-reduced-motion: reduce`).
- **Erwartet:** Automatischer Wechsel lässt sich anhalten (WCAG 2.2.2). Bei «Bewegung reduzieren» kein automatischer Wechsel.
- **Tatsächlich:** Anzeige wechselt 01/06 → 02/06. Es gibt nur Vor/Zurück und Punkte, keine Pause. Übergänge sind bei reduzierter Bewegung korrekt abgeschaltet.
- **Lokal**
- **Vorschlag:** Pause-Knopf anbieten und Autoplay bei `prefers-reduced-motion` abschalten.

### M6 · Potenzial und CMS: Anmeldung nur im Browser, mit einer Zeile umgehbar
- **Bereich:** `potenzial.html`, `cms.html`
- **Schritte:** In der Konsole `sessionStorage.setItem('apb-pz','<Hash aus dem Quelltext>')` setzen und neu laden.
- **Erwartet:** Ohne Passwort kein Zugang.
- **Tatsächlich:** Die Anmeldung ist übersprungen, das Werkzeug ist sichtbar (Login-Formular `hidden=true`). Der SHA-256-Hash steht im HTML. Potenzial und CMS nutzen denselben Hash, also gleiche Zugangsdaten. Das CMS kann ohne GitHub-Token nichts veröffentlichen, die Oberfläche ist aber offen.
- **Lokal** (live gleicher Hash im Quelltext)
- **Vorschlag:** Bewusst entscheiden. Für echte Geheimhaltung einen Schutz auf Server- oder Hosting-Ebene einrichten. Sonst «geschützt» nicht versprechen. Getrennte Zugangsdaten für CMS und Potenzial.

### M7 · Potenzial: rechtskräftige Zone, aber Zonenwerte aus der Teilrevision (Uster)
- **Bereich:** `potenzial.html` · Parzelle C3420, Seestrasse 110a, Uster (eigenes Büro)
- **Schritte:** Anmelden → «Seestrasse 110a 8610 Uster» → Treffer wählen.
- **ÖREB amtlich:**
  - rechtskräftig: G3 (36 %) und I4 (64 %)
  - Änderung mit Vorwirkung (Teilrevision 13.4.2026): **W3/70G** auf der ganzen Parzelle
- **Tatsächlich:** Das Werkzeug zeigt «Industriezone I4 … Wohnungen sind nicht vorgesehen» und keine Kennwerte. Für alle Uster-Zonen nimmt es aber die Werte aus genau dieser Teilrevision («gilt mit Vorwirkung», z. B. W4/70 mit 2 DG). Damit mischt es zwei Rechtsstände, und das Ergebnis widerspricht sich je nach Parzelle.
- **Lokal** (live gleiche Daten)
- **Vorschlag:** Bei Vorwirkung beide Stände zeigen oder einheitlich den Vorwirkungs-Stand rechnen, mit Hinweis.

### M8 · Potenzial: widersprüchliche Wohnungszahl und Flächenannahme, auch im PDF
- **Bereich:** `potenzial.html` und PDF «Potenzialstudie» · Parzelle B5559, Brunnenstrasse 20, Uster (W4/70)
- **Schritte:** Parzelle wählen → Schritt 1 lesen → «Zeile/Riegel» → «Dieses Volumen entwerfen» → «Weiter → Wohnungsmix» → «Potenzialstudie als PDF».
- **Tatsächlich:**
  - **Schritt 1:** «Wohnungen ca. 31 · HNF ≈ 78 % GF» (bei 3'384 m²)
  - **Schritt 4:** **24 Wohnungen**, «NWF/GF 60 %» (bei 3'349 m²)
  - **PDF:** Seite 2 nennt 60 %, Seite 3 (Rechenweg) «Hauptnutzfläche GF × 78 %».
- **Erwartet:** Eine einheitliche Annahme, Zahlen in derselben Grössenordnung.
- **Vorschlag:** Eine Kennzahl festlegen und in Schritt 1, Mix und PDF gleich verwenden.

### M9 · Potenzial: 7 von 15 Testparzellen ohne Kennwerte, Wald fehlt ganz
- **Bereich:** `potenzial.html`
- **Tatsächlich:**
  - **Wald:** Gemeinde fehlt in `assets/data/bzo.json` («noch nicht in unserer Tabelle»). Beide Testparzellen ohne Werte.
  - **Andere Zonen:** Kernzonen, Zonen für öffentliche Bauten und Arbeitszonen haben keine Werte. Betroffen sind Usterstrasse 100 Wetzikon (KB), Zürcherstrasse 14 Volketswil (KI), Hegnauerstrasse 10 Volketswil (Oe), Zürichstrasse 1 Maur (K) und Seestrasse 110a (siehe M7).
  - Das Werkzeug sagt das offen, und der ÖREB-Teil erscheint trotzdem.
- **Erwartet:** Laut Testauftrag gehört Wald zu den Zielgemeinden.
- **Vorschlag:** Wald (BZO) ergänzen. Kernzonen wenigstens mit Grundmassen (Vollgeschosse, Höhen) erfassen.

### M10 · Leistung: Projektseiten und Chronik laden auf dem Handy langsam
- **Bereich:** Projektseiten, Chronik, Textseiten · Handy (iPhone 13, ca. 1,6 Mbit/s, 150 ms Latenz, CPU ×4) · live
- **Messung:**

| Seite | Gewicht | LCP | grösste Dateien |
|---|---|---|---|
| projekt-333 | 902 KB | **5,4 s** | 333-kff/01.webp 228 KB, 01-s.webp 54 KB **zweimal** |
| chronik | 536 KB | 3,6 s | 333-kff/01.webp 228 KB (Vollbild auch auf dem Handy) |
| aktuell | 606 KB | 2,3 s | img/atelier.jpg 318 KB (JPG, kein WebP) |
| buero / leistungen / karriere | ca. 180 KB | ca. 2,5 s | LCP ist der Lead-Text, verzögert durch die Einblend-Animation `.rv` |
| index | 338 KB | 0,9 s | 01-s.webp zweimal geladen |
| projekte | 441 KB | 2,6 s | – |

- **Doppelter Download:** Der Preload im `<head>` lädt `…/01-s.webp` ohne `?v=`, das Skript danach mit `?v=…`. Der Browser lädt beides (Startseite und Projektseiten).
- **Vorschlag:**
  - Preload-URL mit `?v=` schreiben.
  - Auf schmalen Bildschirmen das `-s`-Bild als Hero nehmen (`srcset`/`sizes`).
  - `atelier.jpg` als WebP ausliefern.
  - Lead-Text ohne Einblend-Verzögerung zeigen.

---

## Klein

### k1 · Potenzial: Wetzikon als «ENTWURF … noch nicht rechtskräftig» bezeichnet – Status veraltet
- **Gemeinde:** Wetzikon, Parzellen 2047 und 10837 (WG2.9)
- **Werte:** BMZ 2.9, Fassadenhöhe 11.4/18.4 m sind **richtig**, geprüft gegen die Synopse in der Genehmigungsverfügung.
- **Status:** Die BZO ist seit 25.3.2026 festgesetzt, die Baudirektion hat sie am 1.10.2026 verfügt (teilweise nicht genehmigt, ÖREB: «Änderung mit Vorwirkung»). Der Text «Entwurf, öffentliche Auflage 16.1.2025» ist überholt.
- **Vorschlag:** `stand` in `bzo.json` nachführen.

### k2 · Potenzial: Baufeld unterschiedlich
Brunnenstrasse 20 Uster: Schritt 1 nennt «Baufeld ca. 3'491 m²», Schritt 2 und PDF «Zulässiges Baufeld ca. 3'503 m²».

### k3 · Potenzial: Wohnungsmix-Anzahl passt nicht zu den Anteilen
Eingestellt sind 30/40/25/5 %. Ergebnis bei 24 Wohnungen: 7/9/7/1.
- 4.5 Zi.: 7 Wohnungen = 29 % statt 25 %
- 3.5 Zi.: 9 Wohnungen = 38 % statt 40 %

Falls das an der Geometrie liegt, wäre ein kurzer Hinweis hilfreich.

### k4 · Startseite «30 Jahre»: Balken ohne Ziel, zu klein, EN-Beschriftung deutsch
- **Tote Anker:** Die Balken der Jahre 1997–2001, 2004, 2009, 2013 und 2018 verlinken auf `chronik.html#j1997` usw. Diese Anker gibt es nicht, die Chronik öffnet oben (DE + EN).
- **Deutsch auf EN:** `aria-label` lautet «1997: Chronik».
- **Klickfläche:** Balken 8 × 3 px (axe `target-size`, WCAG 2.5.8). Die Jahr-Knöpfe der Chronik sind 10 px breit.
- **Lokal und live**
- **Vorschlag:** Leere Jahre nicht verlinken oder auf das nächste Jahr mit Eintrag springen. Klickfläche vergrössern.

### k5 · Sprachumschalter: sichtbarer Text nicht im zugänglichen Namen
Alle Seiten zeigen «EN»/«DE», das `aria-label` lautet aber «English version»/«Deutsche Version» (axe `label-content-name-mismatch`, WCAG 2.5.3).
**Vorschlag:** «EN – English version».

### k6 · Mini-Karte: `aria-label` auf `div` ohne Rolle
Betrifft alle Projektseiten (axe `aria-prohibited-attr`, `#mini-map`).
**Vorschlag:** `role="region"` oder `role="img"` setzen.

### k7 · EN Startseite 375 px: «200 CHF million» bricht unschön
Angezeigt wird «200CHF» und darunter «million». Im DE steht «200 Mio. Fr.» sauber.
**Vorschlag:** «CHF 200m» oder geschützte Leerzeichen.

### k8 · Kontaktformular: leeres Absenden öffnet trotzdem das Mailprogramm
- **Schritte:** `kontakt.html` → «Nachricht senden» ohne Eingaben.
- **Tatsächlich:** Es öffnet sich `mailto:` mit Betreff «Neubau – Website» und leerem Text. Das Feld Name ist `required`, wird wegen `novalidate` aber nicht geprüft. Es kommt kein Hinweis.
- **Vorschlag:** Name und Nachricht prüfen und die Fehlermeldung am Feld zeigen.

### k9 · Projektübersicht: Filter und Suche gehen beim Neuladen verloren
Nur Thema (`#thema=`) und Ansicht (`#ansicht=`) stehen in der Adresse. Merkmale (z. B. Holzbau), Kostenrahmen und Suchbegriff fehlen.
Beispiel: Lernen + Holzbau + 2–5 Mio. ergibt 2 Projekte, nach dem Neuladen sind es wieder 16. Teilen per Link geht so nicht.

### k10 · Chronik beginnt mit «0 Jahre apb · 0 Projekte in dieser Chronik»
Der Zähler hängt an der Scrollposition. Ganz oben liest er sich, als sei die Chronik leer (DE + EN, lokal und live).
**Vorschlag:** Startwert «1996 · 47 Projekte» oder andere Beschriftung.

### k11 · Tippfehler und uneinheitliche Schreibweisen in den Projektfakten
Alle Punkte lokal und live (`data.js`):
- **320 Kirchgemeindehaus Pfäffikon (DE):** Bauherr «Röm.-Kath. Kirchgemeinde **Pfäiffikon** ZH». EN ist richtig.
- **«Planerwahl. 1. Rang»** mit überzähligem Punkt bei 14 Projekten, bei 278 korrekt «Planerwahl 1. Rang».
- **309 MFH Pfisterhölzli:** «2.65 Mio. **Fr**» ohne Punkt.
- **016:** «Kirchturm **St.Katharina**» ohne Leerschlag.
- **DE-Kennwerte:** «662 Fr./**m3** (BKP 2/m3 GV), 2'318 Fr./**m2**», in derselben Box bei den Kenndaten aber «m³/m²». EN ist durchgehend richtig.
- **BKP-Bereiche gemischt:** «BKP 1-9» (Bindestrich, 25×) und «BKP 1–9» (Halbgeviertstrich, 8×).
- **Firmenname uneinheitlich:** «Pirmin Jung Ingenieure für Holzbau AG» / «Pirmin Jung Ing. für Holzbau AG» / «PIRMIN JUNG Ingenieure für Holzbau AG» (306, 310, 319).
- **319 Schulhaus Aussergass:** Status und Fertigstellung fehlen in den Fakten, obwohl das Projekt in Listen als «Realisiert 2023» erscheint.

### k12 · Zwei Projekte mit identischem Titel
`projekt-261-…` (2007) und `projekt-261-10-…` (2016) heissen beide «Schulanlage Wüeri, Uster» (Titel und H1, ebenso EN «Wüeri School Complex, Uster»). In Suchergebnissen, Tabs und im CMS sind sie nicht unterscheidbar.
**Vorschlag:** Etappe oder Jahr in den Namen.

### k13 · CMS auf dem Handy (375 px)
- Der Hinweis lautet «Projekt **links** auswählen», die Liste steht aber oben.
- Die Projektliste zeigt nur rund 4 Einträge in einem kleinen Scrollbereich.
- Der Reiter «Veröffentlichen» ist angeschnitten (horizontal scrollbar).
- Nur Oberfläche geprüft, nichts veröffentlicht, kein Token eingegeben.

### k14 · Potenzial auf dem Handy: Platzhalter abgeschnitten
«z. B. Seestrasse 110a Uster · Uster B…» ist abgeschnitten. Die Feldbeschriftung ist auf 375 px nicht sichtbar, nur der Platzhalter.

---

## Anhang: Potenzial – 15 Parzellen gegen ÖREB-Auszug

**Methode:** Adresse im Werkzeug suchen und auswählen. Dann den ÖREB-Auszug (`maps.zh.ch/oereb/v2/extract`) zur selben EGRID abrufen und Parzellennummer, Fläche und Grundnutzung vergleichen. Zonenwerte stichprobenweise mit den amtlichen BZO-PDFs abgeglichen.

**Ergebnis:**
- Parzellennummer, Fläche und Zone stimmen bei **15/15** mit dem ÖREB überein. Bei Mischzonen zeigt das Werkzeug die Zone mit dem grössten Anteil.
- **Volketswil W2/35 (Art. Grundmasse):** AZ 35 %, 2 VG + 1 DG, Grenzabstand 4,5/9 m, Länge 32 m, Fassadenhöhe 7,5 m, Mehrlängenzuschlag ¼ bis max. 5 m – korrekt.
- **Grüningen W2/50 (Art. 33):** AZ 50 %, 2 VG + 2 DG, Fassadenhöhe 8,10 m, Länge 30 m, Grenzabstand 5/10 m, Grünflächenziffer 40 % – korrekt.
- **Maur W2/35:** AZ 35 %, Länge 25 m, Fassadenhöhe 7,5 m, Grenzabstand 6/10 m – korrekt.
- **Wetzikon WG2.9:** BMZ 2.9, Fassadenhöhe 11,4 m (giebelseitig 18,4 m) – korrekt (nur der Status ist veraltet, siehe k1).
- **Uster W4/70 und W3/70G (Teilrevision 13.4.2026, Art. 29/33):** W4/70: AZ 70 %, 4 VG + 2 DG oder Attika, Länge 60 m, Grundabstand 5 m + ⅓ Mehrlänge bis 12 m, FH 14,7 m (Flachdach 15,7 m). W3/70G: AZ 70 %, 3 VG + 1 DG, Grundabstand 4 m bis 10 m, FH 11,4 m. Gewerbebonus ein Fünftel – korrekt. Arbeitsplatzzonen (G3, I4) sind in der BZO mit Werten geregelt (Art. 34), im Werkzeug aber ohne Werte (siehe M7/M9).

| Adresse | Parzelle · Fläche | Zone (ÖREB = Werkzeug) | Kennwerte im Werkzeug |
|---|---|---|---|
| Seestrasse 110a, Uster | C3420 · 9'616 m² | I4 64 % / G3 36 %, Vorwirkung W3/70G | keine (siehe M7) |
| Brunnenstrasse 20, Uster | B5559 · 4'834 m² | W4/70 | AZ 70 %, 4 VG + 2 DG, FH 14,7 m, GF 3'384 m² |
| Aathalstrasse 10, Uster | A5181 · 431 m² | W4/70G (Vorwirkung W4/70) | AZ 70 %, GF 302 m² |
| Bahnhofstrasse 160, Wetzikon* | 2047 · 2'036 m² | WG2.9 | BMZ 2.9, FH 11,4/18,4 m |
| Usterstrasse 100, Wetzikon | 10917 · 1'924 m² | Kernzone B | keine (Kernzone) |
| Weststrasse 20, Wetzikon | 10837 · 776 m² | WG2.9 | BMZ 2.9, GF 750 m² |
| Neuguetweg 20, Volketswil** | 7037 · 97 m² | W2/35 | AZ 35 %, «Baufeld zu klein» (Reihenhausparzelle, plausibel) |
| Zürcherstrasse 14a, Volketswil | 7886 · 5'458 m² | KI 53 % / Ia 47 % | keine (Kernzone) |
| Hegnauerstrasse 10, Volketswil | 6663 · 12'650 m² | Oe | keine (Oe) |
| Talacher 20, Grüningen | 202 · 648 m² | W2/50 | AZ 50 %, 2 VG + 2 DG, GF 324 m² |
| im Haufland 5, Grüningen | 2830 · 733 m² | W2/50 | AZ 50 %, GF 367 m² |
| Jonastrasse 10, Wald | 9824 · 3'892 m² | IG 5.5 99 % / K I 1 % | keine (Wald fehlt) |
| Bachtelstrasse 30, Wald | 6668 · 309 m² | Kernzone I | keine (Wald fehlt) |
| Lohwisstrasse 20, Maur (Ebmatingen) | 4344 · 340 m² | W2/35 | AZ 35 %, «keine Lösung» (Abstände 6/10 m, plausibel) |
| Zürichstrasse 1, Maur | 6727 · 291 m² | Kernzone K | keine (Kernzone) |

\* Suche «Bahnhofstrasse 160 Wetzikon» liefert als ersten Treffer «Usterstrasse 160». Das kommt so von geo.admin, kein Fehler des Werkzeugs; gewählt wurde ein passender Treffer.
\** «Gutenswilerstrasse 20» gibt es nicht; geo.admin liefert «Neuguetweg 20».

**Ebenfalls geprüft:**
- Klick in die Karte wählt die Parzelle (B7336 Uster).
- Nach dem Neuladen ist die letzte Parzelle wieder da.
- Benutzername ohne Gross-/Kleinschreibung und mit Leerzeichen am Ende funktioniert.
- Volumenvarianten, Entwurf mit Länge, Tiefe, Geschossen und Dach, Explosionsaxo «von SW/SO/NW/NO» und Wohnungsmix funktionieren.
- Das PDF (3 Seiten A4, 866 KB) wird heruntergeladen.
- Handy 375 px ohne seitliches Überlaufen.
- Keine Konsolenfehler.

---

## Zusammenfassung

**Geprüft, ohne Befund:**
- **Layout:** Alle 124 öffentlichen Seiten (DE + EN, ohne CMS/Potenzial/Präsentation) bei 375 und 1280 px, lokal und live (248 Aufrufe je Umgebung). Kein seitliches Überlaufen, keine abgeschnittenen Texte. Unterlängen und Silbentrennung sind sauber, die Titel trennen manuell.
- **Konsole und Bilder:** Keine Konsolenfehler, keine kaputten oder verzerrten Bilder. Live einmal HTTP 503 auf `206-rbl/04-s.webp`, beim erneuten Laden 3× 200, also vorübergehend bei GitHub Pages. Tablet-Stichproben (iPad Mini, iPad Pro quer) ohne Befund.
- **Links:** Alle internen Links und Weiterleitungen (75) führen auf vorhandene Dateien, Ausnahme k4. Externe Links (SIA, Minergie, swisstopo, Leaflet) liefern 200. Die Fusszeile ist auf allen Seiten gleich und funktioniert.
- **Projektseiten:**
  - Alle 47 per Skript, DE + EN: Fakten, Galerie, Pläne, Mini-Karte (lädt beim Scrollen), 3D-Knopf, Beteiligte, verwandte Projekte (263 nur 2, sonst 3).
  - Vor/Zurück-Kette lückenlos und gegenseitig stimmig.
  - Genauer angesehen:
    - 333: alles inkl. 3D und Tastatur
    - 180: Fakten, Karte, Galerie DE/EN
    - 306 EN: Galerie, Pfeiltasten, Esc
    - 320: Fakten
    - 261/261-10: Titel
- **Übersicht und Navigation:** Raster, Liste, Karte (Markierungen) und Zeitachse funktionieren. Sortierung, Themenfilter und Themenseiten funktionieren. Das Handy-Menü öffnet und schliesst mit Esc, nur nicht per Antippen (K1).
- **3D-Ansicht:**
  - Laden: Desktop ca. 12 s, iPhone ca. 11 s (SwiftShader).
  - Modell, Karte, Luftbild und Bäume lassen sich umschalten.
  - Projektpunkt anklicken öffnet die Karte.
  - Esc schliesst, der Fokus kehrt zum 3D-Knopf zurück.
  - Auf dem Handy ist die Bedienung ok.
- **Englisch:** Ausser den genannten Stellen (M2, k4) kein Restdeutsch, auch nicht in `aria-label`, `alt`, `title` und Platzhaltern. Firmen- und Ortsnamen bleiben bewusst deutsch.
- **Barrierefreiheit:**
  - axe auf 17 Hauptseiten × 2 Sprachen × 2 Breiten: nur die Punkte k4–k6. Die Kontrastmeldungen der Startseite (`.w`) betreffen den Zustand vor dem Einblenden; nach dem Scrollen ist der Text hell.
  - Fokusrahmen sichtbar.
  - Such-Dialog: Esc schliesst, der Fokus geht zurück.
  - Bei «Bewegung reduzieren» sind Intro, Übergänge und weiches Scrollen aus, ausser der Slideshow (M5).
- **SEO:**
  - Alle indexierbaren Seiten haben Titel, Beschreibung, Vorschaubild, Canonical und hreflang. Die Beschreibungen sind eindeutig.
  - `sitemap.xml` (120 Adressen) verweist nur auf vorhandene Dateien. `robots.txt` und `llms.txt` sind vorhanden und stimmig.
  - `noindex` auf der ganzen Vorschau ist laut README gewollt.
- **Inhalte:**
  - Projektzahl 47 ist einheitlich.
  - «mehr als 100 Projekte», «200 Mio.», «seit 1996» und «2011 Übergabe» stimmen auf Startseite, Leistungen, Büro und Aktuell überein.
  - «16 Schul- und Kindergartenbauten» (Schulbau, llms.txt) und «mehr als 10» (Leistungen) widersprechen sich nicht.
  - Die «39 Projekte» in `praesentation.html` beziehen sich auf die alte Website.
- **CMS:** Anmeldung und Oberfläche funktionieren (Projektliste, Editor mit Feldern, Bildern, Plänen und Fakten), keine Konsolenfehler. GitHub-Aufrufe waren blockiert, es wurde keiner ausgelöst.

**Nicht prüfbar (mit Grund):**
- **Echte Geräte** (iOS Safari, Android Chrome): nur emuliert in Chromium. Safari-eigene Eigenheiten (Fokus, 100vh, Tastatur) sind ungeprüft.
- **3D mit echter GPU:** nur SwiftShader. Im Luftbild fehlten nach 4 s Kacheln am Rand; ob das am Software-Renderer liegt, war nicht zu klären. Darum kein Befund.
- **LCP im Feld:** gemessen mit simulierter Drosselung, keine echten Nutzerdaten.
- **Screenreader:** nur axe und DOM-Prüfung, kein NVDA- oder VoiceOver-Durchgang.
- **CMS «Veröffentlichen» und GitHub-Token:** laut Auftrag nicht ausgeführt.
- **Englische Sprachqualität im Detail:** Stichproben ohne holprige Stellen. Das muttersprachliche Gegenlesen steht bereits in `OFFENE-PUNKTE.md`.
