# Merge-Notiz Barrierefreiheit (WCAG 2.1 AA)

Branch: `claude/project-thread-cj2ejq` (ab `4cb197b`). Nur Quelldateien geändert, keine gebauten HTML-Dateien: nach dem Mergen einmal normal bauen.

Zusammenführen: `git fetch origin claude/project-thread-cj2ejq && git merge FETCH_HEAD`, dann Build laut CLAUDE.md.

## Geänderte Dateien
- `assets/js/main.js`
  - Projektseite: Galeriebilder, Titelbild und Pläne mit Tastatur öffnen (Tab + Enter/Leertaste), Name «… – vergrössern» bzw. «enlarge».
  - Bildergalerie: grosses Bild bekommt Alt-Text (Projekt + Bildlegende).
  - Handy-Menü: Fokus springt beim Öffnen auf den ersten Link, bleibt im Menü (Tab-Schleife), Esc gibt Fokus an den Menüknopf zurück.
  - Mini-Karte: `role="region"` (aria-label war sonst ungültig).
- `assets/css/style.css`
  - Fokusrahmen innen bei Titelbild, Galeriebild, Plan (sonst abgeschnitten).
  - Umbruch bei 320 px (WCAG 1.4.10): `.h1` min. `min(40px, 10.5vw)`, Kennzahlen-Raster `minmax(0,1fr)` und Zahl `min(42px, 10.5vw)`. Ab ca. 380 px Breite unverändert.
- `tools/build.py`: Sprachlink aria-label «EN – English version» (sichtbarer Text muss im Namen stehen); Kontaktkarte `role="region"`.
- `tools/englisch.py`, `content/en/seiten.py`: gleiches für «DE – Deutsche Version».
- `tools/praesentation.py`: leere Spaltenüberschrift mit unsichtbarem «Kennzahl».

## Geprüft, in Ordnung
Skip-Link, sichtbarer Fokus überall, Überschriften-Hierarchie (je ein h1), Landmarks, Formular-Labels, Suche als Dialog mit Fokusführung, Lightbox-Fokusfalle, reduzierte Bewegung, Kontraste (axe ohne Befund ausser unten).

## Bewusst offen
- Startseite Statement: Wörter sind vor dem Scrollen auf 14 % gedimmt (axe meldet Kontrast). Gestaltungsabsicht, wird beim Scrollen voll sichtbar; bei «reduzierte Bewegung» ohnehin voll.
- Alt-Texte der Projektbilder sind generisch («Projekt – Bild 3»), wo keine Legende existiert. Echte Bildbeschreibungen bräuchten Inhalte von apb.
