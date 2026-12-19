# Konzept: Zonenwerte für die ganze Schweiz (Stufe 2, zur Freigabe durch Dominik)

Stand 19.12.2026. Nur Konzept – umgesetzt wird erst nach Freigabe. Was hier als «geprüft» steht, ist in dieser Session abgerufen;
«zu prüfen» heisst: plausibel, aber noch nicht nachgesehen.

## 1. Was wir aus Zürich gelernt haben
- Zürich hat mehr als erwartet: Der Kanton publiziert die **harmonisierte Nutzungsplanung als OGD-WFS mit Kennwerten** je Zone
  (`ogd-0156_arv_basis_np_gn_zonenflaeche_f`: AZ, BMZ, ÜZ, Voll-/Dach-/Untergeschosse, Attika, Fassaden-/Gebäude-/Gesamthöhe,
  Grünflächenziffer, Wohnanteil, Rechtsstatus, Daten, Dokumentlink) – geprüft. Damit sind alle 160 Gemeinden mit Dichte und Höhen abgedeckt.
- **Fehlt überall in den Geodaten:** Grenzabstände, Mehrlängenzuschlag, Gebäudelänge, Arealbonus, Ausnahmen. Die stehen nur im BZO-Text.
- Laufende Revisionen liegen im Parallel-Layer `…_proj_f` (Auflage, Festsetzung, Genehmigung) – damit lässt sich der Rechtsstand automatisch markieren.
- Die Dokumentenablage hat eine JSON-API (`oerebdocs.zh.ch/api/v1/documents.json`) – die BZO-Texte jeder Gemeinde sind automatisch auffindbar.
- Kantons- und Handdaten stimmten bei ~60 Zonen bis auf wenige Fälle überein; die Abweichungen waren veraltete Handerfassungen. Beide Quellen gegeneinander zu prüfen lohnt sich.

## 2. ÖREB-Dienste der Kantone
- Alle Kantone führen den ÖREB-Kataster (Stand Bund: `ch.swisstopo-vd.stand-oerebkataster` – für ZG, AG, SZ, SG, TG «eingeführt», geprüft).
- Bundesvorgabe «ÖREB-Webservice (Aufruf eines Auszugs)» Version 2: `GetEGRID` (Koordinate → Parzelle), `GetExtractById` (JSON/XML/PDF).
  Die Zone steht als Eigentumsbeschränkung im Thema `ch.Nutzungsplanung` (Grundnutzung) mit `LegendText`, `TypeCode`, `Lawstatus`
  und Links auf die Rechtsvorschriften (`LegalProvisions`). Das Format ist schweizweit gleich; **die Zonencodes und Legendentexte nicht.**
  Zürich setzt den Code in Klammern ans Ende («Wohnzone 2-geschossig (W2/40)») – darauf beruht `auswerten()`. Andere Kantone: zu prüfen.
- Basis-URLs der Webservices je Kanton: Der Bund liefert nur die Client-Adressen (z. B. oereb.zg.ch, oereb.geo.sg.ch, oereb.tg.ch,
  apps.geo.ag.ch/oereb, map.geo.sz.ch). Die Service-Endpunkte (`…/extract/json?EGRID=`) sind je Kanton **zu prüfen** und in einer Tabelle
  `assets/data/oereb-dienste.json` festzuhalten. Achtung CORS: Der Browser muss den Dienst direkt aufrufen dürfen (bei ZH geht das).

## 3. Was der Bund zentral bietet – und was fehlt
| Angebot | Inhalt | Kennwerte? |
|---|---|---|
| geo.admin `ch.are.bauzonen` «Bauzonen Schweiz (harmonisiert)» | Bauzonenflächen mit harmonisierter Hauptnutzung (`ch_code_hn`, z. B. 11 = Wohnzonen), Gemeinde, Kanton – geprüft | **nein** |
| geodienste.ch `npl_nutzungsplanung` (MGDM Nr. 73, V1.2), WFS | Grundnutzung mit kommunalem/kantonalem Typ, Hauptnutzung, Rechtsstatus, Dokument – geprüft | **nein** (WFS ohne Ziffer) |
| geodienste.ch INTERLIS-Download je Kanton | Klasse `Typ` mit optionalem Feld `Nutzungsziffer` + `Nutzungsziffer_Art` | **teilweise:** ZG 47/164 Typen, SZ 162/2643, SG 1244/12871 (Art meist «keine»), AG 23444/120183 Einträge, TG 0 – Stichprobe 19.12.2026 |
| Zürich: geodienste «im Aufbau» | – | stattdessen kantonaler WFS (siehe 1.) |

Fazit: Der Bund liefert **Zone und Hauptnutzung flächendeckend**, aber höchstens **eine Ziffer** (AZ oder BMZ), keine Geschosse, Höhen,
Abstände oder Längen. Für ein brauchbares Potenzial braucht es pro Kanton entweder einen kantonalen Datensatz wie in Zürich oder den BZO-Text.

## 4. Dichtemasse und Höhenbegriffe
- IVHB (Interkantonale Vereinbarung über die Harmonisierung der Baubegriffe) in Kraft seit 26.11.2010. Beigetreten u. a. SO (2011), VS (2016), JU (2019);
  AG hat die Begriffe in die Bauverordnung (§§ 16–31) übernommen. Vollständige, aktuelle Beitrittsliste: **zu prüfen** (BPUK / LexFind).
- Zürich ist nicht beigetreten, hat die Begriffe aber ins PBG übernommen; die Gemeinden stellen ihre BZO schrittweise um.
  Aus dem kantonalen Datensatz (Abruf 19.12.2026): 68 Gemeinden IVHB (Fassadenhöhe), 72 noch altes Recht (Gebäudehöhe), 16 gemischt, 4 ohne Höhen.
- Dichtemasse in den Kantonen (Grundwissen, je Kanton zu bestätigen): AZ (ZH, AG, SZ, ZG…), BMZ (ZH, ZG…), ÜZ, Geschossflächenziffer GFZ (IVHB-Begriff, u. a. SG, TG),
  in der Westschweiz IUS/IBUS/COS. Höhen: Fassadenhöhe, Gesamthöhe (IVHB) oder Gebäude-/Firsthöhe (altes Recht).
- Das Werkzeug muss deshalb **Dichtemass und Höhenbegriff je Zone ausweisen**, nicht nur Zahlen.

## 5. Datenformat (Vorschlag)
Eine Datei pro Kanton, damit nicht alles auf einmal geladen wird (Zürich allein: 365 KB roh, 39 KB gzip):
```
assets/data/zonen/index.json        { "ZH": {"datei": "zonen/zh.json", "stand": "2026-12-19", "oereb": "https://maps.zh.ch/oereb/v2/extract/json", "codeMuster": "klammer"} , ... }
assets/data/zonen/zh.json           { "<bfs>": { Gemeinde wie heute in bzo.json } }
assets/data/zonen/zh-laufend.json   laufende Revisionen (Information)
```
Gemeinde (wie heute, ergänzt): `name`, `bfs`, `stand`, `quelle`, `artikel`, `recht` («IVHB» / «altes Recht»), `daten` («kt», «hand», «bzo»),
`grosser_abstand`, `areal`, `gewerbe_bonus`, `laufend`, `geprueft`.
Zone (wie heute, ergänzt): Dichte **ein** Feld je Mass (`az`, `bmz`, `uez`, neu `gfz`, `ius`…), Höhen (`fh`, `fh_giebel`, `fh_flach`, `gh`, `gesamthoehe`, `firsthoehe`),
Geschosse (`vg`, `dg`, `ug`, `attika`), Abstände (`ga_k`, `ga_g`, `ga_max`, `mlz`, `mlz_max`), `laenge`, `wohnen`, `gewerbe`,
Herkunft `q` («kt» kantonaler Datensatz, «bzo» aus BZO-Text belegt), `unsicher`, `hinweis`, `stand`, `artikel`.
Schlüssel der Gemeinde = **BFS-Nummer** (eindeutig, auch bei Fusionen und gleichen Namen; der ÖREB-Auszug liefert `MunicipalityCode`).

## 6. Codeänderungen für die Potenzial-Session (Spezifikation, nicht umgesetzt)
1. Gemeinde per BFS-Nr. finden (`RealEstate.MunicipalityCode`), Name nur als Rückfall.
2. Kanton aus dem Auszug bzw. der Parzellensuche (`ak` / Kantonskürzel) bestimmen, `zonen/index.json` laden, dann nur die Kantonsdatei.
3. ÖREB-Endpunkt je Kanton aus `index.json` statt fest `maps.zh.ch`.
4. Zonencode-Extraktion je Kanton konfigurierbar (`codeMuster`: Klammer am Ende / `TypeCode` / Legendentext-Abgleich).
5. Neue Felder anzeigen: `q` (kt/bzo) als eigene Quellmarke, `unsicher` als Warnung, `recht` und `laufend` im Rechenweg; `gfz`/`ius` in `kennwerte()`.
6. Fehlende Abstände ehrlich zeigen: ohne `ga_k` kein Baufeld zeichnen, Hinweis «Grenzabstand nicht erfasst – BZO Art. … prüfen».
7. Laufende Revision: wenn `zonen/<kt>-laufend.json` einen Eintrag für die Parzellenzone hat, Hinweis «Revision festgesetzt – Vorwirkung möglich».

## 7. Aufwand und Reihenfolge (Vorschlag, ehrlich geschätzt)
Grundlage: In Zürich brauchte der automatische Teil (WFS, Dokumente, Generator, Stichproben) rund einen halben Tag; das Ergänzen der Abstände aus dem BZO-Text
etwa 20–40 Minuten Rechenzeit pro Gemeinde plus Gegenprüfung.

| Kanton | Gemeinden | Automatisch | BZO-Text nötig für | Schätzung |
|---|---|---|---|---|
| ZG | 11 | Zone + teils AZ/BMZ (MGDM) | Geschosse, Höhen, Abstände | 1–2 Tage |
| SZ | 30 | Zone + wenige AZ | fast alles | 3–4 Tage |
| TG | 80 | nur Zone | alles | 6–8 Tage |
| SG | 75 | Zone, kaum Ziffern | alles | 6–8 Tage |
| AG | ~200 | Zone + teils AZ (MGDM) | Geschosse, Höhen, Abstände | 10–15 Tage |
| übrige CH | ~1500 | Zone | alles | Monate – nur bei Bedarf bzw. wenn Kantone Kennwerte publizieren |

Empfohlene Reihenfolge: **ZG → SZ → TG → SG → AG** (klein und datenreich zuerst; AG zuletzt wegen Menge).
Vorher prüfen, ob ein Kanton wie Zürich einen eigenen Kennwert-Datensatz hat (kantonale Geoportale) – das kann den Aufwand halbieren.
Risiken: Codes im ÖREB weichen von den Kennwert-Daten ab; Revisionen veralten die Daten (Lösung: monatlicher Abgleich per Skript wie `tools/zonen_wfs.py`).
