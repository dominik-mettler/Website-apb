# Merge-Notiz: Befunde aus dem Testbericht (Branch claude/project-thread-4j0h0l)

Basis: `claude/apb-website-redesign-jmiwyv` (5de7d06), darin schon gemergt: `claude/project-thread-cj2ejq` (Barrierefreiheit) und
`ac96b98` (Handy-Tempo, nur Quellen/Bilder). Commit 1 = Quellen, Commit 2 = gebaute Seiten (beim Zusammenführen weglassen und neu bauen).

## Behoben
- K1 Handy-Menü: Kopfzeile liegt bei offenem Menü über der Menüfläche (z-index 65, nicht ausgeblendet) → × schliesst (style.css).
- M1, k5, k6: über den Barrierefreiheit-Branch.
- M2 Lightbox: Fokus springt beim Öffnen auf «Schliessen» (visibility ohne Verzögerung), Rückgabe ans Bild (dank M1), EN-Label «Image gallery».
- M3 Suche: Tippfehlertoleranz (1 Buchstabe falsch/fehlt/vertauscht ab 5 Zeichen) in Seitensuche und Projektübersicht; Nummer in der Übersicht suchbar.
- M4 Startseite: Cursor steht nach Klick auf die Lupe im Suchfeld.
- M5 Slideshow: Pause-Knopf zwischen den Pfeilen; bei «Bewegung reduzieren» startet sie angehalten.
- M10: Preload/Hero/Atelier über Handy-Tempo; Lead-Text der Seitenköpfe ohne Ausblendung (nur noch leichtes Hochgleiten).
- k4 «30 Jahre»: leere Jahre nicht mehr verlinkt, Klickfläche volle Höhe, Beschriftung DE/EN.
- k7 EN «CHF million» bricht nicht mehr.
- k8 Kontaktformular: Name und Nachricht werden geprüft, Hinweis am Feld.
- k9 Projektübersicht: Merkmale, Kosten und Suchbegriff stehen in der Adresse (#merkmal=…&kosten=…&suche=…).
- k10 Chronik: Zähler «0/45 Projekte».
- k11 Schreibweisen: Korrekturen zentral in tools/projekte_einbauen.py (FIX + Regeln: m²/m³, BKP 1–9, «Mio. Fr.», Pirmin Jung, St. Katharina, Pfäffikon, «Planerwahl 1. Rang»); 319 mit Status und Fertigstellung (daten.py); EN-Schlüssel in content/en/fakten.py nachgezogen.
- k13 CMS Handy: Reiter umbrechen, Liste höher, Hinweis «oben» statt «links».

## Nachtrag (Dominik ok, 19.12.2026)
- k12: «Schulanlage Wüeri Trakt B» (261, 2007) und «Schulanlage Wüeri Erweiterung» (261-10, 2016), EN «Wing B» / «Extension» (daten.py, en/projekte.py, Name-Override in projekte_einbauen.py). Alte Adressen leiten weiter (seo.py, ALT).
- k4: schmale Balken auf dem Handy bleiben so.

## Offen
- Nicht angefasst: M6, M7–M9, k1–k3, k14.
