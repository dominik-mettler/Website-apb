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
- **Status:** gemeldet 20.12.2026
