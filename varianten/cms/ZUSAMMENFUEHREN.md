# CMS: Aktuell und Stellen – zum Zusammenführen

> Aktuelle, vollständige Übergabe: `content/cms/UEBERGABE.md`.

Branch: `claude/adoring-cori-0lwvx2` (Stand 19.12.2026). Enthält **nur Quelldateien**, keine gebauten Seiten –
nach dem Zusammenführen einmal neu bauen (Befehl aus CLAUDE.md), dann pushen.

## Was neu ist
- CMS-Bereiche **Aktuell** (Meldungen: Datum, Art, Titel, Text, Projekt oder eigener Link, Bild vom Projekt/eigenes/keins,
  Vorschau, ausblenden, löschen) und **Stellen** (offene Stelle oder Initiativbewerbung, Angaben, Absätze, Reihenfolge,
  Lehrstelle: Lehrbeginn und Zeitraum der Bewerbungsgespräche).
- Prüfung vor dem Veröffentlichen gilt auch dafür; Englisch wie bei Projekten (DeepL beim Veröffentlichen, im CMS korrigierbar).
- **Fehler der Live-Seite behoben:** Auf «Karriere» zeigten 5 von 7 Stellen «.» als Überschrift und die Stellenbezeichnung als Pensum
  (Punkt-Zeilen in `tools/jobs.json`). Englisch dafür ergänzt (aus geprüften Texten), fehlende Übersetzungen: 0.
- Ohne CMS-Daten sind `aktuell.html`, `index.html` und beide Sprachen byte-gleich wie vorher (nur «Karriere» ändert sich durch den Fix).

## Dateien
| Datei | Änderung |
|---|---|
| `tools/cms_inhalte.py` | **neu** – Meldungen/Stellen/Lehrstelle aus cms.json oder bisherigen Quellen; Englisch dazu |
| `tools/build.py` | Aktuell aus `cms_inhalte`, Karriere-Schleife ersetzt, Lehrstellen-Daten, Standardinhalte in cms.html (`#cms-std`) |
| `tools/englisch.py` | Wörterbuch um CMS-Texte und neue Lehrstellen-Daten erweitert (6 Zeilen nach `ALLE = …`) |
| `tools/cms_uebersetzen.py` | übersetzt auch Meldungen/Stellen → `cms.json` «en_texte» |
| `tools/projekte_einbauen.py` | Web-Grössen für hochgeladene Meldungsbilder (2 Zeilen in 5c) |
| `assets/js/cms.js` | Tabs Aktuell/Stellen, Zählung, Nachführen, Prüfung |
| `assets/css/style.css` | CMS-Regeln nach `.cms-pruef …` und `.badge.offen` nach `.badge.open` |

## Konfliktgefahr
- `tools/build.py` Abschnitt KARRIERE: wurde dort parallel etwas geändert, meine Fassung nehmen und die andere Änderung
  in `tools/cms_inhalte.py` (Stellendaten) bzw. im Template nachtragen.
- Wichtig: Sobald im CMS eine Meldung veröffentlicht ist, gilt die Liste aus `cms.json`, nicht mehr `content/aktuell.py`.
  Neue Meldungen dann nur noch im CMS erfassen. Gleiches für Stellen (`tools/jobs.json`).

## Noch offen (für content/OFFENE-PUNKTE.md)
- `chronik.html` nennt «Im August 2028 beginnt die nächste Lehrstelle» fest im Text – folgt dem CMS-Lehrbeginn nicht.
- In den Stellentexten steht die Referenznummer auch im letzten Absatz; ändert man im CMS die Referenz, den Absatz mit anpassen.
