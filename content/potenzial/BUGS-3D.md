# Bugs 3D / Potenzial – Breitentest (Zonen-Session)

Breitentest 20.12.2026: 64 Adressen quer durch ZH, lokal (`potenzial.html`, Stand 203e856), Playwright/Chromium (SwiftShader-WebGL), 1280×800 und 375×780. Ablauf je Parzelle: laden → 3D → Variante 2 → «Dieses Volumen entwerfen» → Mix/Axo → PDF; danach 375 px.
Screenshots: `content/potenzial/bugs-3d/`.

## B1 – Handy 375 px: Seite zu breit, Texte rechts abgeschnitten (Hebel-Liste)
- **Wo:** praktisch jede Parzelle mit Ergebnis, z. B. Bergstrasse 20, 8625 Gossau (Parz. 8155, W1.7): Überlauf 194 px; Bahnhofstrasse 1, Uster: 51 px. 31 von 55 gemessenen Seiten betroffen (die übrigen: Nichtbauzonen, Altstadt-Kleinstparzellen ohne Hebel-Liste).
- **Schritte:** 375×780 öffnen, Parzelle wählen, nach unten zu «Hebel» (Dach/Attika anrechnungsfrei, Verglaste Balkone, Arealüberbauung …).
- **Soll:** `document.documentElement.scrollWidth` = 375, Text bricht um.
- **Ist:** `li.h-drin/.h-bed/.h-nein` reichen bis x = 426–569 px; Texte und Zahlen rechts abgeschnitten, die ganze Seite lässt sich seitlich schieben.
- **Ursache (vermutet):** `.pz-hebel-l li { grid-template-columns: 1fr auto }` – `1fr` hat min-content-Breite; lange Titel/Badges («HIER NICHT», «MIT VORAUSSETZUNG») und Zahlen («+ 639 m³ (BMZ +0.7) · +1 VG …») erzwingen die Breite. Vorschlag: `minmax(0,1fr) auto`, Badge umbrechen lassen, `overflow-wrap:anywhere` für Kleintext.
- **Bild:** `bugs-3d/bug1-gossau-375.png`
- **Status:** behoben (4844ab8). Nachtest live 20.12.2026: 36 von 36 Parzellen scrollWidth 375, alle `details` offen, keine Konsolenfehler.

## B2 – Seite friert ein bei sehr grosser/komplexer Parzelle (Strassenparzelle)
- **Wo:** Seestrasse 20.1, 8712 Stäfa (Adresspunkt liegt auf der Strassenparzelle 1580001, EGRID CH570877117688, Polygon mit 1423 Stützpunkten). Gleiches passiert bei jedem Klick auf eine Strasse.
- **Schritte:** Adresse suchen oder auf die Seestrasse klicken.
- **Soll:** Ergebnis oder Hinweis «Strassen-/Verkehrsfläche, keine Bauzone» innert Sekunden.
- **Ist:** Hauptthread blockiert: nach 60 s reagiert die Seite nicht mehr (kein `evaluate`, kein Screenshot möglich), auch nach 180 s nicht. Kein Ergebnis.
- **Vermutung:** Raster/Variantenrechnung bzw. Umgebung (geodienste, BBox der ganzen Strasse) über die ganze Strassenparzelle. Vorschlag: Parzellen ausserhalb Bauzone oder mit > n Stützpunkten / > x m² vor der Volumenrechnung abfangen.
- **Bild:** keins möglich (Seite eingefroren).
- **Status:** behoben – Nachtest live 20.12.2026: Ergebnis nach 6 s, Seite reagiert.

## B3 – Gelände-Profil: URL zu lang → CORS-Fehler, kein Gefälle
- **Wo:** Stäfa (oben): `profile.json`-Anfrage mit 12 556 Zeichen; geo.admin antwortet ohne CORS-Header → `Access to fetch … blocked`, Konsolenfehler.
- **Soll:** Gefälle auch bei Parzellen mit vielen Stützpunkten.
- **Ist:** Abfrage scheitert; Konsolenfehler; kein Geländehinweis.
- **Vorschlag:** Ring vor `gelaende()` auf ≤ ~150 Punkte vereinfachen (jeden k-ten Punkt) oder POST.
- **Status:** offen – Nachtest live 20.12.2026: CORS-Fehler auf `profile.json` weiterhin.

## B4 – Ausserhalb ZH: technische Fehlermeldung im Text
- **Wo:** Sonnenbergstrasse 10, 8512 Wetzikon TG.
- **Ist:** «Für diesen Ort konnte kein ÖREB-Auszug geladen werden (nur Kanton Zürich). (Failed to execute 'json' on 'Response': Unexpected end of JSON input)».
- **Soll:** nur der erste Satz; technischer Teil in die Konsole.
- **Status:** behoben – live: «… Das Tool deckt nur den Kanton Zürich ab.»

## Nebenbefund
- Jeder Seitenaufruf: 404 auf `assets/data/bzo-zh-neu.json` – behoben (Abruf entfernt), live kein 404 mehr.

## Geprüft ohne Befund
- 62 Parzellen geladen (Hang, Ecke, Wald/Gewässer, < 300 m², > 10 000 m², Kernzone, Zone ohne Ziffer, Uster/Wetzikon mit festgesetzter Revision, MFH-Umgebung, Altstadt-Grenzbau, ausserhalb ZH). Keine `pageerror`-Ausnahmen, 3D lädt überall (ausser B2).
- 18 Parzellen mit Varianten durch den ganzen Ablauf (3D → Variante 2 → Axo → PDF): Variantenwechsel wirkt, eigene Bauten ausgeblendet, Nachbarn sichtbar, Volumen auf Gelände/im Baufeld, Axo im PDF = Axo im Tool (Stichprobe 3 PDFs).
- Unklar, nicht als Bug gemeldet: Wetzikon Guyer-Zeller-Strasse 5 (Parz. 10749): Punkthaus in der Axo teilweise ausserhalb der gestrichelten Linie – Parzelle ist ein langer Streifen, Ausschnitt nicht eindeutig. Uster Z5 (B6799) und Dielsdorf (1960): Gelände in Variante 2 grob/holprig (Kachel-Nachladen?).
- Viele Kleinparzellen/Kernzonen: «Baufeld zu klein» → keine Varianten (fachlich plausibel, nicht geprüft).
