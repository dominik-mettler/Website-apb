# Merge-Notiz Thread «Eigenständigere Pfeile» (19.12.2026)

Stand: alles schon im Hauptbranch `claude/apb-website-redesign-jmiwyv`, nichts mehr offen zum Zusammenführen.

## Im Hauptbranch (bereits gepusht)
- `4cb197b` Halbpfeil statt Standard-Pfeil – einzige echte Änderung: Regel `.arr` in `assets/css/style.css`
  (SVG-Maske, 30×10 px, Farbe über currentColor; `.arr::before/::after` entfernt).
  Alle übrigen 128 Dateien sind nur neu gebaute HTML-Seiten (neuer `style.css?v=`-Hash).
  Bei Konflikten: HTML-Dateien der anderen Session nehmen, `.arr`-Regel übernehmen, dann neu bauen.
- `62b192b`, `7a8d406`, `b434396`: Vorschauen `varianten/edel` und `varianten/bild` angelegt und wieder gelöscht (Netto: keine Änderung).

## Verworfen (nicht übernehmen)
- «edel»: nummerierte Rubriken, eckige Knöpfe, Light-Titel, Masskette, einfarbige Karte, ein Grund, Projektnummern, Achslinien.
- «bild»: Startbild ohne Titel, kleine Schrift, Bildfolge statt Karussell, Projektseite Bild frei, weniger Effekte.
- Pfeil-Varianten A (Skizzenstrich) und B (Schnittpfeil). Vergleichsbild: Project Files `vorschau-edel/pfeile.png`.
