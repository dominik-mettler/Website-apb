# Merge-Notiz: Situationspläne statt alter Lagegrafiken (Session «HP Pläne», 19.12.2026)

Branch `claude/hp-plaene`. Vorher/Nachher: `vorher-nachher.webp` (oben alt, unten neu auf der Seite).

## Befund
In 12 Projekten war das letzte Galeriebild eine alte Lagegrafik der früheren Website. Sie zeigte das Projekt als achsparalleles rotes Rechteck auf grauem, treppig ausgeschnittenem Grund, ohne Nordpfeil und ohne Massstab:
180-mwu, 241-mrn, 254-mad, 270-bsb, 278-seh, 281-mzv, 289-mtf, 292-mlw, 304-sth, 306-gzm, 308-mzu, 313-gbw.
Die 3D-Ansicht, die Mini-Karte, das Potenzial-Werkzeug und die apb-Situationspläne in `p2/` sind davon nicht betroffen.

## Änderung
- **neu** `tools/situation_av.py`: zeichnet den Situationsplan aus der amtlichen Vermessung (geodienste.ch, LCSF in LV95).
  - echte Umrisse von Gebäuden, Strassen und Gewässern
  - Ausschnitt rechteckig, 2400×1600 wie die übrigen Pläne
  - Projekt dunkel, Nachbarn grau
  - Nordpfeil und Massstabsbalken, Schrift mit Inter gesetzt
  - Ausgabe: `assets/img/projects/<id>/situation(.webp|-s.webp)`, die Bilder sind committet.
- **neu** `content/situation-auswahl.json`: Projektgebäude, wo `volumen.json` nicht reicht. Abgeleitet durch Abgleich der alten Grafik mit der amtlichen Vermessung und mit dem GWR geprüft:
  - 241-mrn: fünf MFH von 2007, Seefeld-/Seestrasse
  - 281-mzv: vier Gebäude
  - 304-sth: Schulhaus Eichwisstrasse 57a, 2014
  - 308-mzu: drei Gebäude
- `tools/projekte_einbauen.py`, Schritt 4b: nimmt das alte Galeriebild heraus und hängt den Plan als «Situation» an (Abschnitt «Pläne», gleiche Darstellung wie die übrigen Pläne).

Gebaute Dateien (`*.html`, `data.js`, `data-en.js`, `01-m.webp`) sind nicht committet. Nach dem Merge einfach neu bauen.

## Geprüft (lokal gebaut, Playwright)
- alle 12 Seiten bei 375 und 1280 px: Plan geladen, keine Konsolenfehler
- 292-mlw: Lage passt zur alten Grafik (runder Turm)

## Nachtrag 3D (Freigabe Dominik)
- `content/geo.json`: 241-mrn → Seefeldstrasse 4a (Mitte der fünf MFH), 304-sth → Eichwisstrasse 57a (GWR-Koordinaten)
- `content/volumen-auswahl.json`: 241-mrn (5 MFH, 2007), 281-mzv (Zürcherstrasse 12/14a/14b, Tolackerstrasse 8), 304-sth (57a, 2014), 308-mzu (Zentralstrasse 17a/21, Brauereistrasse 3)
- `tools/projekt_volumen.py`: mit Auswahl grösserer Suchradius (alle Gebäude im Ausschnitt); `content/volumen.json` für diese 4 neu
- Geprüft lokal in 3D (Modell): alle Projektgebäude orange, keine Konsolenfehler

## Ungenutzte alte Lagegrafiken (nur aufgelistet, nicht gelöscht)
`assets/img/projects/`: 318-epu/22, 319-sag/13, 321-pbv/18, 324-kbg/15, 325-kjw/13, 326-shu/08, 327-sdu/13, 329-sam/08 (je .jpg, -s.jpg, -s.webp) – diese Projekte zeigen Bilder aus `p2/`.

## Nachtrag Gestaltung (Dominik: Variante B)
- `tools/situation_av.py`, Stil B (Grauwert) als Standard:
  - Nachbarn grau mit feiner Kontur, Projekt weiss mit feinem Schlagschatten (Länge aus der GWR-Höhe)
  - Projektparzelle gestrichelt (AV RESF), Wald und Gewässer dezent
  - Rand mit Rahmen, Nordpfeil und Massstab (Inter) gross genug fürs Handy
- Varianten A und C bleiben im Werkzeug (`VARIANTE=A|C`), Vergleich: `varianten-vergleich.webp`
- 12 Pläne neu, geprüft bei 375 und 1280 px, keine Konsolenfehler
- 3D-Gesamtansicht: alle Projektgebäude orange (`assets/js/map3d.js`, Neubauten erst aus der Nähe)

## Offen
- Live-Prüfung nach Merge und Build.

## Nachtrag: ohne Nordpfeil und Massstab
Auf Wunsch von Dominik entfernt (Nordpfeil, Massstabsbalken, weisses Legendenfeld). Rand und Rahmen bleiben. Alle 12 neu erzeugt, lokal bei 375 und 1280 px geprüft: Plan lädt, keine Konsolenfehler.
