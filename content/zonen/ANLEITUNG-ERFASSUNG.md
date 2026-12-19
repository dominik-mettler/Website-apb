# Anleitung: BZO-Werte einer Zürcher Gemeinde ergänzen

Ziel: Für jede Wohnzone (W, WG, K, KW, Q, Z) die Werte, die der kantonale Datensatz **nicht** hat, aus dem BZO-Text holen
(Gebäudelänge, Grenzabstände, Mehrlängenzuschlag, Artikel) und die Werte, die er hat, gegenprüfen (AZ/BMZ/ÜZ, Geschosse, Höhen).
Grundsatz: **nichts erfinden.** Nur Werte, die im rechtsgültigen BZO-Text stehen. Unklares in `unsicher` schreiben statt raten.

## Ablauf
1. `python3 tools/zonen_auftrag.py <BFS>` – zeigt Wohnzonen (Code = Schlüssel wie im ÖREB) mit Kantonswerten und die Dokumente.
2. Massgebend ist die **konsolidierte Bauordnung (in Kraft)**. Ist eine Revision *in Kraft* jünger als deren Stand und betrifft sie die
   Grundmasse, gilt der Revisionstext (Genehmigungsdokument). Laufende Verfahren (Auflage, Festsetzung, Genehmigung) **nicht** übernehmen,
   nur in `laufend` erwähnen.
3. PDF seitenweise lesen: `python3 tools/zonen_pdf.py <docid>` listet Seiten mit Stichworten, `python3 tools/zonen_pdf.py <docid> --seite N` zeigt eine Seite.
   Seitenzahl = Zählung dieses Werkzeugs (1 = erste PDF-Seite), nicht die gedruckte Seitenzahl.
4. Datei `content/zonen/bzo/<BFS>.json` schreiben (Format unten).
5. `python3 tools/zonen_belege_pruefen.py` – jede Zahl muss auf der angegebenen Seite stehen; Abweichungen zum Kanton werden gelistet.
   Fehlende Belege korrigieren (richtige Seite angeben oder Wert entfernen). Abweichungen zum Kanton nicht «angleichen», sondern im BZO-Text klären
   und in `abweichungen_kanton` begründen (z. B. «BZO-Revision 2025 noch nicht im Datensatz»).

## Format `content/zonen/bzo/<BFS>.json`
```json
{
  "bfs": 120, "name": "Wald (ZH)",
  "modus": "ergaenzen",
  "docid": 12825,
  "quelle": "https://oerebdocs.zh.ch/getDoc?docid=12825",
  "stand": "Bauordnung Gemeinde Wald, Stand 26.5.2017 (in Kraft); altes Recht (Gebäudehöhe)",
  "artikel": "Art. 13",
  "grosser_abstand": "gilt für die am meisten gegen Süden gerichtete Längsseite (Art. 14)",
  "areal": "Art. 30: ab 4000 m²; ...",
  "gewerbe_bonus": "",
  "laufend": "Teilrevision IVHB, öffentliche Auflage 6.2.–7.4.2026",
  "zonen": {
    "W 1.4": {"bmz": 1.4, "vg": 2, "dg": 1, "gh": 7.5, "laenge": 25, "ga_k": 4, "ga_g": 8, "mlz": [0.25, 16], "mlz_max": 5,
              "artikel": "Art. 13", "seite": 7, "beleg": "Wohnzone W 1.4 ... 1.4 ... 2 ... 25 ... 4 ... 8"}
  },
  "abweichungen_kanton": [],
  "unsicher": []
}
```
- Schlüssel unter `zonen` = Code aus `zonen_auftrag.py` (genau so geschrieben).
- Felder (nur setzen, wenn im Text): `az` (Anteil, 40 % → 0.4), `bmz` (m³/m²), `uez` (Anteil), `vg`, `dg`, `ug` (anrechenbare UG), `attika` (1 = zulässig),
  `fh` (Fassadenhöhe traufseitig bzw. allgemein), `fh_giebel` (absolute Höhe; nennt die BZO nur einen Zuschlag, kein Feld, Zuschlag in `hinweis`), `fh_flach` (Flachdach/Attika, falls eigener Wert), `gh` (Gebäudehöhe, altes Recht),
  `firsthoehe`, `gesamthoehe`, `laenge` (Gebäude- bzw. Gesamtlänge max.), `ga_k` (kleiner Grundabstand bzw. einziger Grundabstand), `ga_g` (grosser Grundabstand),
  `ga_max` (Höchstmass Grundabstand inkl. Zuschlag, falls so geregelt), `mlz` = [Anteil, ab Fassadenlänge m] (z. B. 1/4 ab 16 m → [0.25, 16]),
  `mlz_max` (max. Zuschlag in m), `mlz_g` (eigener Zuschlag zum grossen Abstand), `gfz_gruen` (Grünflächenziffer, Anteil), `wohnanteil_min`, `gewerbe`: true bei WG.
- Sagt der BZO-Text ausdrücklich, dass es einen Wert **nicht** gibt (z. B. keine Ziffer), den Wert auf `null` setzen – dann wird der Kantonswert entfernt und die Zone als unsicher markiert.
- Pro Zone: `artikel`, `seite` (Zahl oder Liste), `beleg` (kurzer wörtlicher Auszug der Tabellenzeile/Textstelle), optional `docid` (wenn anderes Dokument als oben), `unsicher: true` (wenn die Werte nur unter Bedingungen gelten, z. B. nur mit Gestaltungsplan), `hinweis` (kurz, für Bauherrschaften verständlich).
- Kernzonen/Quartiererhaltungszonen ohne Ziffer: Geschosse, Höhen, Abstände, Länge erfassen; Grenzabstand nur, wenn BZO ihn nennt oder ausdrücklich auf das PBG verweist (dann `hinweis`: «Grenzabstand nach § 270 PBG»).
- `modus`: `ergaenzen` (Standard). `ersetzen` nur, wenn eine bestehende Handerfassung in `content/potenzial/bzo_daten.py` veraltet ist.
- Nicht anfassen: `assets/js/potenzial.js`, `assets/data/*`, andere Gemeinden. Nicht committen.

- `ziffer_offen: true` je Zone: Die BZO hat eine Ziffer, sie ist aber nicht eindeutig erfassbar (z. B. abhängig von einer Grundzone oder nur in bezeichneten Teilgebieten). Der Generator setzt dann `q: "kt"`, damit das Potenzial-Werkzeug nicht von «BZO ohne Ziffer» ausgeht. Fehlt az/bmz/uez bei `q: "kt+bzo"`, heisst das: Die BZO hat keine Ziffer.
