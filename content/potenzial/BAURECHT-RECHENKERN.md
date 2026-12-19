# Potenzial-Tool: Baurecht im Rechenkern (Stand 19.12.2026)

> Erinnerung: **Dominik liefert noch 2–3 Machbarkeitsstudien von apb (PDF)** zur Kalibrierung.

Grundlage: PBG ZH (LS 700.1, Stand 1.1.2026) und ABV (LS 700.2, Stand 1.1.2025). Beide wurden im amtlichen Wortlaut gelesen, nicht aus Sekundärquellen.
Für Gemeinden ohne IVHB-Anpassung der BZO gilt das alte Recht (vor 1.3.2017). Das Tool liest das je Gemeinde aus `bzo.json`, Feld `ivhb`.

## 1. Was das Tool rechnet (mit Rechtsgrundlage)

| Thema | Regel im Tool | Grundlage |
|---|---|---|
| Dach-/Attika-/Untergeschoss | Diese Flächen zählen nur, soweit sie je Geschoss die Fläche übersteigen, die sich ergibt, wenn man die zulässige Ausnützung gleichmässig auf die zulässigen Vollgeschosse verteilt. Gilt nicht bei der Baumassenziffer, dort zählt alles Oberirdische. | § 255 Abs. 3 PBG (neu inkl. Attika), Abs. 2 alt; VB.2010.00577, BRGE I 0093/2022; § 258 PBG |
| Attika-Fläche | neu: Rücksprung nur auf den Traufseiten (½ Höhe), Fläche ≈ 77 % des Normalgeschosses; alt: 60 % | § 275 Abs. 4, § 280 Abs. 2 PBG; BRGE III 0116/2023 (Gemeinde darf den Rücksprung nicht verschärfen) |
| Dachgeschoss (Satteldach) | Kniestock bis 1.5 m, nutzbar ≈ 65 % (neu) / 55 % (alt) | § 275 Abs. 2 PBG |
| Geschosse aus Höhe | Geschosszahl = ⌊(FH − 0.6 m Sockel) / 3.0 m⌋; mit Vollgeschoss-Vorgabe das Minimum von beidem | § 275 Abs. 3 PBG (UG max. 2.5 m im Mittel über Terrain) |
| Grenzabstand | Abstand aus der Zone, min. 3.5 m, gegenüber Strassen Strassenabstand/Baulinie | § 270 Abs. 1, § 265 PBG |
| Mehrlängenzuschlag | je Fassade senkrecht gemessen: (Länge − zuschlagsfreie Länge) × Faktor, mit Maximum aus der BZO; gilt nur gegen Nachbarn, nicht gegen Strassen | §§ 21–27 ABV; BRGE I 0115/2018 (abgewinkelte Fassaden) |
| Gebäudeabstand | auf der eigenen Parzelle: «Summe der beidseitig nötigen Grenzabstände», als läge eine Grenze dazwischen: vor der Hauptseite (Richtung des grossen Abstands) der grosse, gegenüber der kleine Abstand, je mit Mehrlängenzuschlag; Bauten mehr als 20 m hinter der Strasse mindestens den Abstand nach § 270 Abs. 2 je Seite (Auslegung) | § 271 PBG (Wortlaut gelesen, Stand 1.1.2026) |
| Gelände / Hanglage | amtliches Höhenmodell swissALTI3D (DTM 2 m) entlang der Grenze; mittleres Gefälle aus Ausgleichsebene; < 5 % eben, 5–10 % leicht geneigt, ≥ 10 % Hanglage mit Hinweis UG-Definition (harmonisiert § 275 Abs. 3: im Mittel ≤ 2.5 m, nirgends > 3 m; alt §§ 275/276: mehrheitlich über gewachsenem Boden). Gerechnet wird weiterhin eben. | § 5 ABV; § 275 Abs. 3, § 276 Abs. 1 PBG (beide Fassungen gelesen) |
| Nachbarbaute zu nah | steht ein Nachbargebäude näher als 3.5 m an der Grenze, muss der Neubau Grenzabstand + 3.5 m zum Gebäude einhalten | § 274 PBG |
| Weniger Geschosse, kleinerer Abstand | wenn die BZO das vorsieht (z. B. Uster −1.0 m je weggelassenes VG): zusätzliche Variante mit kleinerem Abstand | BZO, z. B. Uster Art. 45 Abs. 2 |
| Kantonaler Mindestabstand | 3.5 m; ab 12 m Fassadenhöhe hinten/rückwärtig + Mehrhöhe (max. 16.5 m), seitlich innerhalb 20 m ab Strasse nicht; ohne BZO-Abstand gilt 3.5 m | § 270 Abs. 1–2 PBG |
| Strassenabstand | 6 m nur, wo keine Baulinie besteht; sonst gilt die Baulinie | § 265 Abs. 1 PBG |
| Wald/Gewässer | Waldabstands- und Gewässerabstandslinien wie Baulinien; Gewässerraum-Flächen ausgeschlossen | §§ 66, 67, 262 PBG; Art. 41c GSchV |
| Grosser Grundabstand frei | Gossau, Fällanden: alle vier Seiten probiert, grösstes Baufeld gewählt; Gossau an der Strasse nur Strassenabstand | Gossau Art. 26, Fällanden Art. 25 |
| Arealüberbauung | eigene, bedingte Variante mit den BZO-Boni (Ziffer, Geschosse, Höhe, Länge) ab Mindestfläche; Abstände zu Nachbarn unverändert | §§ 69–73 PBG, § 72 Abs. 2 PBG, BZO |
| Rechtsstand | festgesetzte, nicht genehmigte BZO: Warnung, nur einschränkende Wirkung | §§ 234 f. PBG |
| Dachaufbauten | Anteil der Fassadenlänge neu ½, alt ⅓, oder strenger nach BZO | § 292 PBG |

Jede Variante zeigt, welche Regel sie begrenzt (Ziffer, Vollgeschosse, Fassadenhöhe, Gebäudelänge, Baufeld).

## 2. Hebel «Mehr herausholen» (im Tool je Parzelle mit Status)

Status: **drin** = in der Zahl schon enthalten · **ja** = zulässig ohne Bewilligungsspielraum · **bed.** = bedingt (Gestaltung, Vertrag, Ermessen) · **nein** = Voraussetzung fehlt.

1. Dach/Attika anrechnungsfrei (§ 255 Abs. 3 PBG) – drin
2. Untergeschoss am Hang: Räume mit Wohnnutzung nur soweit zulässig; Keller zählen nicht (VB.2024.00369)
3. Verglaste Vorbauten/Wintergärten: unbeheizt bis 20 % (neu) / 10 % (alt) nicht anrechenbar; BMZ +20 % (§ 10 lit. c, § 13 Abs. 2 ABV)
4. Gemeinschaftsräume ≥ 20 m² bis 2 % frei (§ 10 lit. a ABV)
5. Arealüberbauung: Bonus nur, wenn die BZO ihn festlegt; Abstände zu Nachbarn, Strassen, Wald und Gewässer nicht reduzierbar (§§ 69–73, § 72 Abs. 2 PBG). Werte je Gemeinde in `bzo.json` (`areal_*`).
6. Gewerbebonus (BZO, z. B. Uster Art. 33: +⅕)
7. Kleinerer Grenzabstand bei weniger Geschossen (BZO)
8. Näherbaurecht mit Nachbarn: gerechnet auf 3.5 m (§ 270 Abs. 3 PBG; VB.2015.00349)
9. Balkone/Erker bis 2 m in den Grenzabstand, auf ½ (neu) bzw. ⅓ (alt) der Fassade (§ 6c ABV / § 260 Abs. 3 alt)
10. Tiefgarage bis an die Grenze (§ 269 PBG)
11. Kleinbauten ≤ 50 m², 4/5 m hoch, nicht anrechenbar (§ 2a ABV, § 273 PBG)
12. Dicke Wärmedämmung: FH +25 cm max. (§ 280 Abs. 4 PBG), bei Bestand § 253a PBG
13. Ausnützungsübertragung vom Nachbarn (RB 1997 Nr. 91; VB.2016.00676)
14. Weniger Pflichtparkplätze mit Mobilitätskonzept (§§ 242–243 PBG)
15. Pflichten: Mindestausnützung, Grünflächenziffer (§ 257 PBG, § 12 ABV)
16. Dachaufbauten: ½ (neu) bzw. ⅓ (alt) der Fassadenlänge oder BZO-Wert (§ 292 PBG)
17. Pflicht hindernisfrei ab 9 Wohnungen (§ 239a Abs. 2 PBG)
18. Pflicht Spiel- und Ruheflächen bei MFH (§ 248 PBG)
19. Niedriger bauen, enger stellen: bis 12 m Fassadenhöhe kein Zuschlag zum Mindestabstand; als Variante «Höhe bis 12 m» gerechnet, Geschosse = ⌊(12 m − 0.6 m Sockel) ÷ 3 m⌋ (§ 270 Abs. 2, § 271 PBG)
20. Grenzbau / geschlossene Überbauung: nur wo die Zone es erlaubt (Zonenhinweis), Voraussetzungen Bautiefe 14/20 m, Anbaumöglichkeit, Öffnungen nur mit Zustimmung; nicht gerechnet (§§ 286, 287, 289 PBG, Wortlaut gelesen)

## 3. Bewusst nicht gerechnet
- Greifensee Art. 27 Abs. 2 (Fassadenlängen zusammenrechnen bei Gebäudeabstand < 7 m): innerhalb der Parzelle nie erreicht (eigene Bauten ≥ 2 × kleiner Grenzabstand = 8 m); gegenüber Nachbarbauten nicht modelliert.
- Einordnung/Gestaltung (§ 238 PBG, VB.2022.00508): bleibt ein Ermessensentscheid, nur als Hinweis.
- Kernzonen: Kernzonenpläne regeln Lage und Höhe parzellenscharf; das Tool zeigt Richtwerte.
- Lärm, Störfall, Denkmalschutz: nur als Hinweis aus ÖREB/Katastern.
- Arealüberbauung: als bedingte Variante gerechnet; Gestaltungsanforderungen (§ 71 PBG) prüft das Werkzeug nicht.
- Terrain eben; Unterscheidung Strasse/Weg (immer 6 m).

## 4. Unsicherheiten in den BZO-Daten
Siehe Docstring in `bzo_daten.py` und Feld `hinweis` je Zone. Wichtig:
- Uster: Teilrevision 13.4.2026 mit Vorwirkung, kantonale Genehmigung offen.
- Wetzikon: Parlament 10.11.2025, kantonale Genehmigung offen.
- Volketswil: geltende BZO 2007/2022 ist **nicht** IVHB-angepasst (früher falsch erfasst).
- Pfäffikon: Teile laut BDV 5.6.2025 nicht genehmigt.
- Seegräben: BZO 1997 (nachgeführt 2017), alte Begriffe.

## 5. Zusammenführen (für die Haupt-Session)
Diese Arbeit liegt auf Branch `claude/sharp-mayer-esgtdu`. Geänderte Dateien:
- `assets/js/potenzial.js` (Rechenkern, Hebel, Rechenweg)
- `assets/css/style.css`: nur der Block ab `/* Potenzial v2 */` am Dateiende
- `assets/data/bzo.json`, `content/potenzial/bzo.json`, `content/potenzial/bzo_daten.py`
- `content/potenzial/*.md`, `tools/potenzial_variante.py`
- Vorschau: `varianten/potenzial/` (eigene Kopie von Seite, JS, CSS und Daten; die Hauptseite bleibt unverändert)

Übernahme: die Dateien oben vom Branch übernehmen, danach normal bauen. `varianten/potenzial/` kann nach der Übernahme gelöscht werden.

## Quellen
- PBG ZH, LS 700.1: https://www.notes.zh.ch/appl/zhlex_r.nsf/WebView/3B9E9F2232301FF3C1258D2A00290112/$File/700.1_7.9.75_131.pdf
- ABV ZH, LS 700.2: https://www.notes.zh.ch/appl/zhlex_r.nsf/WebView/C624AC55D9DDC0B7C1258BDD0044EAEC/$File/700.2_22.6.77_127.pdf
- Entscheide: VB.2010.00577, VB.2015.00349, VB.2016.00676, VB.2022.00508, VB.2024.00369 (VGer ZH); BRGE I 0093/2022, BRGE I 0115/2018, BRGE III 0116/2023; BEZ 2023 Nr. 25; RB 1997 Nr. 91
- BZO je Gemeinde: `bzo.json`, Feld `quelle`
