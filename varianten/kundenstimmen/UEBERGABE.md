# Übergabe Kundenstimmen (Nebensession, Stand 19.12.2026)

Eigenständig: nur dieser Ordner. Keine Änderung an Hauptseite, `tools/`, `content/` oder Build. Zusammenführen = Ordner übernehmen, konfliktfrei.

## Inhalt
- `index.html` – 3 Darstellungsvarianten, nutzt `../../assets/css/style.css` und vorhandene Projektbilder (nur lesend).
  - **A** Zitat auf der Projektseite; Rückfall «Sachaussage» für öffentliche Bauherren (Neutralität im Beschaffungswesen).
  - **B** Stimmen-Band Start-/Themenseiten, filterbar nach Bauherrentyp; gleiche Zitate wie A.
  - **C** «Wiederkehrende Bauherrschaften» – geht ohne Zitate (nur Institutionen, keine Personennamen).
- Alle Zitate sind sichtbar als **Platzhalter** markiert. Keine echten Aussagen, keine Einwilligungen.

## Quelle der Zahlen (Variante C)
`content/datenblaetter/seiten.json` (kv «Bauherrschaft», «Bauherrenvertretung», «Referenzperson») + `content/basis.json`:
SBB AG 10 (206, 235, 245, 251, 258, 270, 275, 299, 300, 344) · Stadt Uster 6 (198, 263, 266, 326, 327, 341) ·
RAK AG + Baugesellschaften Seegarten/Lediweg 4 (180, 218, 241, 292 – Zuordnung über gleiche Referenzperson, **von Thomas bestätigen lassen**) ·
je 2: Hombrechtikon (278, 304), Gossau (324, 334), Wald (313, 325), Maur (306, 329), Kirchgemeinde Dübendorf (016, 310), Nänikon-Greifensee (261, 261-10).
Bauherrenberatung/-vertretung (Firmen, dürfen genannt werden): pom+ (333), MXB Architektur (304, 319), Keller + Partner (263).

## Für die Hauptsession beim Zusammenführen
1. In `content/OFFENE-PUNKTE.md` beim Punkt «Kundenstimmen» ergänzen:
   `→ 3 Darstellungsvarianten: varianten/kundenstimmen/ (A Projektzitat + Sachaussage, B Stimmen-Band, C wiederkehrende Bauherrschaften). Empfehlung: C sofort, A sobald Zitate da sind, B ab ca. 5 Zitaten.`
2. Noch nichts in den Build einbauen – zuerst Entscheid Dominik/Thomas zur Variante.
3. Spätere Umsetzung (Vorschlag): CMS-Feld pro Projekt `stimme: {text, name, funktion, typ: "zitat"|"sach", einwilligung: datum}`;
   Ausgabe nur, wenn `einwilligung` gesetzt. C aus `basis.json` (Bauherr normalisiert) automatisch zählen.
