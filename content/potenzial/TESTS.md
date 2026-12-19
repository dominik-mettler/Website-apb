# Potenzial-Werkzeug: Testparzellen vorher/nachher (Stand 19.12.2026)

43 Adressen aus allen 13 erfassten Gemeinden, dazu Fälle ausserhalb (Zürich, Landwirtschafts- und Freihaltezone).
Geprüft werden Zonentypen, kleine und grosse Parzellen, Eckparzellen, Baulinien und Kernzonen.
Lauf: lokales Prüfskript (Playwright) gegen die Live-Dienste ÖREB ZH, AV und GWR. «vorher» = Werkzeug vom 23.11.2026.

**Lesart:**
- «GF gebaut» enthält die anrechnungsfreien Dach-/Attikaflächen (§ 255 Abs. 3 PBG). Deshalb kann sie grösser sein als «GF max.».
- Der Prozentwert ist die **anrechenbare** Fläche im Verhältnis zur Ziffer.
- «zu klein/schmal» heisst: Im Baufeld hat kein Gebäude mit mindestens 10 m Tiefe Platz. Das Werkzeug schlägt dann eine Aufstockung des Bestands vor.
- «nicht erfasst» heisst: Zone oder Gemeinde fehlt in der Tabelle. Es wird nichts geschätzt.

| Parzelle | Gemeinde | Zone | GF max. (Ziffer) | Baufeld | beste Variante: GF gebaut (anrechenbar in % der Ziffer) | limitierend | Arealüberbauung | vorher (Stand 23.11.) |
|---|---|---|---|---|---|---|---|---|
| Wilstrasse 12 8610 Uster | Uster | W4/70G | ca. 983 m² | ca. 309 m² | zu klein/schmal |  |  | – |
| Loren-Allee 1 8610 Uster | Uster | W4/70G | ca. 1'049 m² | ca. 1'005 m² | 1'296 m² (99 %) | Ausnützungsziffer |  | 837 m² (80 %) |
| Pündtstrasse 8 8610 Uster | Uster | W2/40 | ca. 112 m² | ca. 8 m² | zu klein/schmal |  |  | – |
| Hanfroosenweg 7 8615 Wermatswil | Uster | L2/30 | ca. 667 m² | ca. 1'303 m² | 966 m² (95 %) | Gebäudelänge + Ausnützungsziffer |  | 520 m² (78 %) |
| Am Pfisterhölzli 54 8606 Greifensee | Greifensee | QEZ | – | – | nicht erfasst |  |  | – |
| Zürcherstrasse 12 8604 Volketswil | Volketswil | KI | ca. 4'692 m² | ca. 2'172 m² | 1'856 m² (31 %) | Vollgeschosse + Gebäudelänge |  | – |
| Böschacherstrasse 5 8624 Grüt (Gossau ZH) | Gossau (Zh) | W1.3 | ca. 800 m² | ca. 884 m² | 782 m² (98 %) | Baumassenziffer |  | 468 m² (58 %) |
| Hinterrütistrasse 1 8625 Gossau ZH | Gossau (Zh) | Lk | – | – | nicht erfasst |  |  | – |
| Forchstrasse 150 8032 Zürich | Zürich | W5 | – | – | nicht erfasst |  |  | – |
| Usterstrasse 2 8617 Mönchaltorf | Mönchaltorf | K1 | – | – | nicht erfasst |  |  | – |
| Bahnhofstrasse 20 8603 Schwerzenbach | Schwerzenbach | W4 | ca. 1'575 m² | ca. 579 m² | 1'498 m² (95 %) | Geschosse (Variante mit kleinerem Abstand) + Baufeld (Abstände, Baulinien) |  | 1'329 m² (84 %) |
| Schwerzenbachstrasse 10 8117 Fällanden | Fällanden | KA | ca. 2 m² | ca. 0 m² | zu klein/schmal |  |  | – |
| Zürichstrasse 1 8124 Maur | Maur | K | ca. 117 m² | ca. 0 m² | zu klein/schmal |  |  | – |
| Bahnhofstrasse 100 8620 Wetzikon ZH | Wetzikon (Zh) | KB | ca. 1'157 m² | ca. 361 m² | zu klein/schmal |  |  | – |
| Itziker Dorf-Str. 5 8627 Grüningen | Grüningen | K2/50 | ca. 202 m² | ca. 46 m² | zu klein/schmal |  |  | – |
| Hochstrasse 10 8330 Pfäffikon ZH | Pfäffikon | K | ca. 92 m² | ca. 17 m² | zu klein/schmal |  |  | – |
| Dorfstrasse 10.1 8607 Aathal-Seegräben | Seegräben | Fk | – | – | nicht erfasst |  |  | – |
| Seestrasse 1 8610 Uster | Uster | Z5 | ca. 11'010 m² | ca. 5'159 m² | 8'528 m² (62 %) | Vollgeschosse + Baufeld (Abstände, Baulinien) + niedriger gebaut: kein Zuschlag zum Abstand nach § 270 Abs. 2 PBG |  | 4'530 m² (41 %) |
| Gschwaderstrasse 3c 8610 Uster | Uster | W4/70 | ca. 1'436 m² | ca. 956 m² | 1'568 m² (87 %) | Geschosse (Variante mit kleinerem Abstand) + Baufeld (Abstände, Baulinien) |  | 1'329 m² (93 %) |
| Grütstrasse 140 8624 Grüt (Gossau ZH) | Gossau (Zh) | WG2.4 | ca. 483 m² | ca. 124 m² | zu klein/schmal |  |  | neu |
| Obere Galtbergstrasse 10 8625 Gossau ZH | Gossau (Zh) | W1.3 | ca. 186 m² | ca. 40 m² | zu klein/schmal |  |  | neu |
| Huzlenstrasse 5 8604 Volketswil | Volketswil | W2/30 | ca. 286 m² | ca. 252 m² | zu klein/schmal |  |  | neu |
| Alte Gasse 10 8604 Volketswil | Volketswil | KII | ca. 3'267 m² | ca. 2'253 m² | 1'856 m² (45 %) | Vollgeschosse + Baufeld (Abstände, Baulinien) |  | neu |
| Breitistrasse 10 8606 Greifensee | Greifensee | K II | ca. 174 m² | ca. 1 m² | zu klein/schmal |  |  | neu |
| Im Hof 10 8606 Greifensee | Greifensee | K II | ca. 191 m² | ca. 51 m² | zu klein/schmal |  |  | neu |
| Einhard-Weg 10 8603 Schwerzenbach | Schwerzenbach | W2 | ca. 6'509 m² | ca. 7'659 m² | 5'476 m² (84 %) | Vollgeschosse + Gebäudelänge | 6'458 m² | neu |
| Im Breiteli 10 8117 Fällanden | Fällanden | W3D | ca. 153 m² | ca. 0 m² | zu klein/schmal |  |  | neu |
| Rietwisstrasse 4 8617 Mönchaltorf | Mönchaltorf | öB | – | – | nicht erfasst |  |  | neu |
| Esslingerstrasse 10 8617 Mönchaltorf | Mönchaltorf | W2/30 | ca. 221 m² | ca. 192 m² | 303 m² (99 %) | Ausnützungsziffer |  | neu |
| Pfannenstielstrasse 10 8132 Egg b. Zürich | Egg | Erhaltung des bestehenden Dorf | – | – | nicht erfasst |  |  | neu |
| Langackerstrasse 10 8132 Egg b. Zürich | Egg | W40 | ca. 267 m² | ca. 182 m² | 316 m² (85 %) | Vollgeschosse + Baufeld (Abstände, Baulinien) |  | neu |
| Haldenstrasse 10 8124 Maur | Maur | W1/25 | ca. 187 m² | ca. 0 m² | zu klein/schmal |  |  | neu |
| Bachtobelstrasse 10 8123 Ebmatingen | Maur | W2/45 | ca. 1'536 m² | ca. 2'066 m² | 2'127 m² (100 %) | Ausnützungsziffer |  | neu |
| Kreuzackerstrasse 10 8623 Wetzikon ZH | Wetzikon (Zh) | WG3.3 | ca. 1'542 m² | ca. 638 m² | 1'534 m² (99 %) | Baumassenziffer |  | neu |
| Guyer-Zeller-Strasse 10 8620 Wetzikon ZH | Wetzikon (Zh) | ZA | ca. 2'462 m² | ca. 399 m² | 1'150 m² (47 %) | Fassadenhöhe + Baufeld (Abstände, Baulinien) |  | neu |
| Talacher 20 8627 Grüningen | Grüningen | W2/50 | ca. 324 m² | ca. 172 m² | 331 m² (77 %) | Vollgeschosse + Baufeld (Abstände, Baulinien) |  | neu |
| Russikerstrasse 2 8330 Pfäffikon ZH | Pfäffikon | K | ca. 584 m² | ca. 161 m² | zu klein/schmal |  |  | neu |
| Seestrasse 1 8330 Pfäffikon ZH | Pfäffikon | K | ca. 451 m² | ca. 115 m² | zu klein/schmal |  |  | neu |
| Aretshaldenstrasse # 8607 Aathal-Seegräben | Seegräben | K III | ca. 1'181 m² | ca. 537 m² | 1'061 m² (70 %) | Vollgeschosse + Baufeld (Abstände, Baulinien) |  | neu |
| Brunnenstrasse 20 8610 Uster | Uster | W4/70 | ca. 3'384 m² | ca. 3'184 m² | 4'215 m² (100 %) | Ausnützungsziffer |  | neu |
| Winterthurerstrasse 50 8610 Uster | Uster | W3/50 | ca. 443 m² | ca. 384 m² | 576 m² (97 %) | Geschosse (Variante mit kleinerem Abstand) + Baufeld (Abstände, Baulinien) |  | neu |
| Bachstrasse 5 8604 Volketswil | Volketswil | W2/35 | ca. 203 m² | ca. 140 m² | zu klein/schmal |  |  | neu |
| Seeweg 15.1 8606 Greifensee | Greifensee | K II | ca. 1'561 m² | ca. 3'732 m² | 2'067 m² (100 %) | Ausnützungsziffer |  | neu |

## Wichtigste Änderungen und Gründe
- **Wermatswil L2/30, Loren-Allee W4/70G, Gossau W1.3:** Dach/Attika werden zusätzlich gebaut (§ 255 Abs. 3 PBG). Ausnützung 58–80 % → 95–99 %.
- **Seestrasse Uster Z5:** Der Typ «Zeilenbebauung» mit mehreren Zeilen nach § 271 PBG bringt 41 % → 99 %. Mit dem kantonalen Mindestabstand nach Höhe (§ 270 Abs. 2 PBG, ab 12 m Höhe seitlich ausserhalb 20 m ab Verkehrsbaulinie und hinten zusätzlich die Mehrhöhe) sinkt das Baufeld 6'179 → 5'159 m² und die Ausnützung auf 87 %. Seit der Abstand zwischen den eigenen Zeilen nach § 271 PBG als Summe der beidseitig nötigen Grenzabstände gerechnet wird (Hauptseite gross, Rückseite klein, hinter der 20-m-Zone je mindestens der Abstand nach § 270 Abs. 2), brauchen die rund 19 m hohen Zeilen etwa 21 m Abstand: **52 %**. Die neue Variante «Höhe bis 12 m» (3 VG + Attika, ohne Zuschlag) stellt 5 Zeilen und erreicht 8'528 m² (**62 %**). Gemischte Höhen (hoch vorne, niedrig hinten) rechnet das Werkzeug noch nicht. Ob die BZO-Abstände Uster § 270 Abs. 2 verdrängen, ist Auslegung (BELEGE.md Abschnitt 7).
- **Schwerzenbach W2 (grosse Parzelle):** Der neue Typ «Siedlung» brachte 98 %; mit grossem + kleinem Abstand zwischen den Bauten (§ 271 PBG) statt zweimal dem kleinen sind es korrekt 84 % (Zuschlag nach der zugewandten Fassade). Die Arealüberbauung ergibt etwas mehr (Geschosszahl frei, Länge +10 m) und ist als bedingte Variante ausgewiesen.
- **Gschwaderstrasse W4/70:** Der Mehrlängenzuschlag hat das frühere, zu optimistische Punkthaus (93 %) korrigiert. Die Variante «−1 VG, Abstand −1 m» (Uster Art. 45) ergibt 94 %.
- **Wilstrasse W4/70G:** Seit die doppelten ÖREB-Einträge ihre Geometrie behalten, schneiden die Baulinien das Baufeld auf einen schmalen Streifen. Das apb-MFH von 2002 steht dort. Ob es vor den heutigen Baulinien entstand oder mit Ausnahme, ist im Baulinienplan zu prüfen (offen).
- **Gschwaderstrasse W4/70:** ebenfalls § 270 Abs. 2, 94 % → 87 %.
- **Talacher Grüningen W2/50:** Grosser Grenzabstand frei nach Süden oder Westen (BZO Art. 19/33), das Werkzeug wählt die günstigere Seite. Baufeld 139 → 172 m², neu 331 m² (77 %) statt «zu klein».
- **Kernzonen** jetzt erfasst für Volketswil KI/KII, Greifensee K I/K II, Egg K I/K II, Wetzikon KA/KB/KC und Seegräben K I–IV (Richtwerte, siehe Hinweise je Zone). Volketswil KI 31 %, KII 51 %, Seegräben K III 70 %. Greifensee K II (zwei kleine Altstadtparzellen) und Wetzikon KB bleiben «zu klein/schmal». Kernzonenpläne regeln Lage und Höhe parzellenscharf, die Zahlen sind daher nur Ersteinschätzung. Mönchaltorf: Kernzone weiterhin offen.

## Noch nicht abgedeckt
- Gewässer: geprüft an Bachstrasse 5 Volketswil (Gewässerabstandslinie + Gewässerraum ohne Vorwirkung → Baufeld 140 m², «zu klein»). Wald: Seeweg 15.1 Greifensee (Waldabstandslinie 58 m, statische Waldgrenze, Kernzone K I/K II + Freihaltezone) wird als Linie berücksichtigt. Ohne Linie, aber mit Waldgrenze, erscheint ein Warnhinweis (§ 262 Abs. 1, § 66 PBG).
- Hanglage: Gefälle wird aus swissALTI3D angezeigt (z. B. Wermatswil 15 % nach Süd), gerechnet wird weiterhin eben
- Abgleich gegen den amtlichen ÖREB-PDF-Auszug: stichprobenweise, nicht automatisiert

## Datenprüfung BZO-Werte gegen BZO-Texte (19.12.2026)
Alle 115 erfassten Wohn-, Misch-, Zentrums- und Kernzonen der 13 Gemeinden wurden Feld für Feld mit den BZO-Tabellen verglichen: Dichte, VG/DG, Höhen, Grundabstände, Länge, Mehrlängenzuschlag und Grünflächenziffer. Ergebnis: keine sichere Abweichung. Sechs Zweifelspunkte wurden geprüft:
- Greifensee Mehrlängenzuschlag 12/18 m: in den Daten vorhanden (`mlz_g`).
- Egg K I Mehrlängenzuschlag: als Auslegung markiert.
- Gossau DG/Attika abgeleitet: Art. 8 Abs. 2 lässt die Aufteilung innerhalb der Fassadenhöhen frei.
- Schwerzenbach Gewerbe-EG ohne Zuschlag: im Hinweistext.
- Uster Z3/Z5 Grenzabstand 3.5 m: Quelle § 270 Abs. 1 PBG nun im Zonenhinweis.

Uster: Die Werte entsprechen der festgesetzten neuen BZO (IVHB).

## Strengerer Wert je Regel (19.12.2026)
Testaufbau:
- Geltende BZO aus der Zonen-Session (`bzo.json`, Stand a3b2a39): Uster docid 9309, Wetzikon docid 8898.
- Revision aus `assets/data/bzo-laufend.json`.
- Lokaler Lauf mit dem Harness, `strenger()` in potenzial.js.

| Parzelle | Zone geltend | Revision strenger bei | nicht vergleichbar | GF beste Variante |
|---|---|---|---|---|
| Loren-Allee 1, Uster | W4/70G (anteilig 2 Zonen) | – | FH (Revision IVHB, geltend altes Recht) | 1'178 m² (98 %, AZ) |
| Gschwaderstrasse 3c, Uster | W4/70 | – | FH | 1'555 m² (94 %) |
| Brunnenstrasse 20, Uster | W4/70 | – | FH | 3'468 m² (89 %) |
| Parzelle C3591, Uster | W3/70G | – | FH | 3'276 m² (85 %, VG + Länge) |
| Parzelle B7618, Uster | W3/70G | – | FH | 1'040 m² (47 %, Baufeld) |
| Hanfroosenweg 7, Wermatswil | L2/30 | – | FH | 862 m² (99 %, AZ) |
| Kreuzackerstrasse 10, Wetzikon | WG3.3 | Arealfläche min. (geltend nur Text, gleich 6000 m²) | GH ↔ FH | 1'534 m² (99 %, BMZ) |
| Guyer-Zeller-Strasse 10, Wetzikon | ZA | Arealfläche min. | GH ↔ FH | keine Dichte erfasst |

Befunde:
- Uster: AZ, VG, DG, Länge, Grenzabstände, Höchstmass und Mehrlängenzuschlag sind in beiden Fassungen gleich.
  - Ein Rundungsfehler bei 1/3 gegenüber 0.333 hielt den Mehrlängenzuschlag zuerst fälschlich für strenger. Behoben mit einer Toleranz von 0.005.
  - Die Revision bringt Boni (Attika, AZ-Bonus Gewerbe, Areal-Mehrhöhe), die in der geltenden Erfassung fehlen. Sie werden nicht angerechnet und als «Bonus nur in der Revision – nicht angerechnet» angezeigt.
- Wetzikon: BMZ, Länge und Abstände sind gleich. Die Höhen sind trotz gleicher Zahlen nicht vergleichbar (Gebäudehöhe nach altem Recht gegenüber Fassadenhöhe nach IVHB). Gerechnet wird nach der geltenden Gebäudehöhe, mit dem Hinweis «beide prüfen».
- Gegenprobe mit künstlich strengerer Revision (Uster W4/70 mit AZ 0.60 und Grenzabstand 6 m), Brunnenstrasse 20:
  - Angezeigt wird AZ 60 % und Grundabstand 6.0 m, mit dem Hinweis «Revision strenger bei: AZ, Grenzabstand klein».
  - Die GF der besten Variante sinkt von 3'468 m² auf 2'751 m². Die Logik greift also.
- Rechenweg: zeigt je Feld «geltend X · Revision Y» und die massgebende Fassung (geprüft an C3591 und Kreuzackerstrasse).

## Test mit dem vollständigen Kantonsstand (Zonen-Session 3c8b774, 160 Gemeinden), 19.12.2026
- Es liefen 55 Parzellen: die 43 bisherigen und 12 neue Gemeinden. Die volle Tabelle steht im Scratchpad (tab6.md). JS-Fehler: keine.
- Die bisherigen Parzellen sind stabil. Die Änderungen erklären sich aus der geltenden BZO von Uster:
  - Hanfroosenweg 915 statt 966 m², Brunnenstrasse 3'931 statt 4'215 m², Winterthurerstrasse 518 statt 576 m².
  - Seestrasse Z5 10'046 m² (81 %) statt 8'528 m² mit der früheren 12-m-Variante. Die 12-m-Variante entfällt, weil die geltende BZO keine Fassadenhöhe nennt.
  - Guyer-Zeller-Strasse (Wetzikon ZA): Die geltende BZO hat keine Ziffer, daher keine Geschossfläche (siehe Befund unten).
- **Befund:** 170 Wohn-, Kern- und Zentrumszonen haben im geprüften BZO-Text (`q: kt+bzo`) keine Dichteziffer, aber Geschoss- oder Höhenvorgaben. Das Tool meldete dort «keine Dichte erfasst».
  - **Neu (`ohneZiffer()`):** Hier rechnet das Tool Baufeld × zulässige Vollgeschosse als Obergrenze, mit dem Hinweis «Die BZO setzt keine Dichteziffer … Obergrenze … Kernzonenplan/Ermessen».
  - Wenn das Baufeld erst nach dem Raster bekannt ist, ergänzt das Tool die Werte nachträglich.
  - Ergebnisse:
    - Ossingen K1: 1'146 m², beste Variante 946 m².
    - Wädenswil KA: 992 m², beste Variante 644 m².
    - Bülach KB: 8'442 m² Obergrenze, beste Variante 1'040 m².
    - Winterthur Z6 und Marthalen K: Baufeld zu klein.
- **Offen:** Bei Parzellen in mehreren Zonen rechnet ein Zonenteil ohne Ziffer nur mit, wenn schon vor dem Raster eine Baufeldfläche bekannt ist (Baulinien). Sonst zählt dieser Teil 0.
