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

## Schlussprüfung (live, 21.12.)
**Situationspläne (12):**
- Bei 375 und 1280 px mit DPR 2 werden 1200 px Bildbreite auf 322–353 CSS-px angezeigt, also rund 3,4-fach und scharf auf Retina.
- Die Versionen stimmen mit dem Repo überein (md5). Es gibt keine Konsolenfehler.
- Strichstärken und Grauwerte sind einheitlich, weil alle Pläne mit dem gleichen Werkzeug und Stil gezeichnet sind. Schrift ist keine mehr im Plan.

**Galerien (47 Projekte, 398 Bilder, 70 Pläne):**
- Es gibt keine doppelten Bilder (md5 und Ähnlichkeitswert) und keine falsche Reihenfolge der Pläne.
- Alle Pläne haben das Format 1200×800 mit weissem Grund und keiner Farbe.

Hinweise an den Haupt-Branch, nicht im Umfang dieses Branchs, nichts geändert:
- **Sehr blasse Linien in den Original-apb-Plänen:** 347-gtv und 333-kff (Situation), 318-epu (Ansicht Süd und West), 319-sag p6, 325-kjw p6. Das geht nur mit besseren Vorlagen. Nachzeichnen ist nicht erlaubt.
- **Kleine Schnitte und Ansichten auf dem Blatt** (Zeichnung belegt 20–29 % der Fläche): 319-sag p4/6/7, 321-pbv p4/5, 318-epu p4, 325-kjw p6, 329-sam p4, 333-kff p4/6.
- **Doppelte Beschriftungen:** 333-kff zweimal «Schnitt» (p4/p5), 325-kjw zweimal «Querschnitt» (p3/p4).
- **Galeriebilder mit einfarbigem Rand:** 251-asch 04 (oben 40 %) und 06 (13 %), 275-bsaf 03 (11 %), 258-bpa 09, 309-mpg 09, 218-mfl 02.
- **Alt-Texte:** 224 Galeriebilder haben nur «<Name> – Bild N», weil ihnen die Bildlegende fehlt. Die Pläne haben als Alt-Text nur die Bildlegende (z. B. «Situation»).
- **Projekt 261 doppelt:** Es ist zweimal in content/basis.json (261-swn und 261-10-swn, gleiche Daten).

**3D (alle 47 Projekte, dazu Sichtprüfung bei 8):**
- Kein Pin liegt mehr als 40 m vom Schwerpunkt seines Volumens entfernt. Kein Ring ist entartet.
- Die orangen Volumen sitzen auf den richtigen Gebäuden (241, 266, 281, 292, 304, 308, 334, 344). Es gibt keine Konsolenfehler.
- 7 Pins liegen ausserhalb ihres Volumens:
  - 266: Pin aus swissNAMES3D (Schulareal).
  - 334 und 344: Pin mit der Situation abgeglichen.
  - 245, 275, 319, 329: höchstens 21 m entfernt.
  - Keiner davon ist nachweislich falsch, darum habe ich nichts geändert.
- 5 Projekte haben kein Volumen: 318, 320, 338, 341, 347.
