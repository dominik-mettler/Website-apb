# Merge-Notiz: Website auf dem Handy schneller (Branch claude/project-thread-gz6737)

Keine Gestaltungsänderung: auf dem Handy wird der gleiche Bildausschnitt geladen, nur kleiner.

## Commits
1. «Handy-Tempo: Quellen + Bilder» – nur Skripte, main.js und neue Bilder. **Diesen übernehmen.**
2. «Handy-Tempo: gebaute Seiten» – nur Build-Ergebnis. Beim Zusammenführen weglassen und neu bauen
   (`python3 tools/projekte_einbauen.py && HOME_VARIANT=A python3 tools/build.py && python3 tools/englisch.py && python3 tools/seo.py`).

## Geänderte Dateien (Commit 1)
- `tools/projekte_einbauen.py`: erzeugt pro Projekt `01-m.webp` (Mitte des Titelbilds, 3:4, max. 800×1067) und setzt `mv: 1` in data.js.
- `assets/js/main.js`: neue Funktion `himg()`; Titelbild Startseite + Projektseite nehmen auf Hochformat-Bildschirmen (≤ 3:4) `01-m.webp`;
  «Nächstes Projekt» auf dem Handy `-s.webp`; Projekt-Leiste setzt `srcset` mit 1600er-Bild nur noch ab 861 px Breite.
- `tools/build.py`: Preload Startbild mit `?v=` (vorher doppelter Download) und mit Handy-Ausschnitt; News-Bilder `-s.webp` statt atelier.jpg und mit `?v=`; Atelier-Bild `sizes` 66vw auf dem Handy.
- `tools/seo.py`: Projektseiten bekommen Preload fürs Titelbild (Handy `01-m`, sonst `01.webp`); Vorab-Bild mit `?v=` (kein Doppel-Download).
- Neu: `assets/img/p2/*/01-m.webp`, `assets/img/projects/*/01-m.webp` (47 Dateien, 4 MB).

## Konflikte
- main.js / build.py / seo.py: Änderungen sind kleine, gezielte Ersetzungen; bei Konflikt die Hauptsession-Fassung nehmen und die Stellen oben von Hand nachziehen.
- Gebaute HTML: nur ?v=-Hashes und Preload-Zeilen → `--ours`, neu bauen.

## Messwerte (iPhone 13, gedrosselt 1,6 Mbit/s, 150 ms, CPU 4×; lokal ohne gzip)
| Seite | LCP vorher → nachher | Daten bis ganz unten |
|---|---|---|
| Projektseite 333 Flamingo | 6,8 s → 3,7 s | 1755 → 1402 KB |
| Projektseite 341 Pünt | 6,0 s → 3,8 s | 1738 → 1315 KB |
| Startseite | 2,3 s → 2,2 s | 2011 → 1324 KB |
| Büro | 3,9 s → 3,9 s | 810 → 652 KB |
| Projekte, Schulbau | unverändert | unverändert |
Desktop lädt weiterhin die grossen Bilder.
