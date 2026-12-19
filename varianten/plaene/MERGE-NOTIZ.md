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

## Offen (nicht angefasst)
- **241-mrn**: Kartenpin (`geo`) und 3D-Gebäude (`volumen.json`: Zürichstrasse 1) liegen falsch. Richtig sind die fünf MFH an der Seefeldstrasse 4a–c und Seestrasse 117/119 in Uster.
- **304-sth**: Das 3D-Gebäude ist der Bau von 1985 (Eichwisstrasse 55). Richtig ist der Neubau 57a (EGID 210199730), über `content/volumen-auswahl.json` korrigierbar.
- **281-mzv, 308-mzu**: Die 3D-Ansicht zeigt nur eines der Projektgebäude.
- Alte Lagegrafiken liegen ungenutzt in `assets/img/projects/` bei Projekten mit `p2/` (318, 319, 321, 324, 325, 326, 327, 329). Sie können gelöscht werden.
- Auf der Live-Seite erst nach Merge und Build sichtbar, dort noch nicht geprüft.
