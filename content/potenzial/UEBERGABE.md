# Übergabe Potenzial-Werkzeug (Branch `claude/sharp-mayer-esgtdu`, Stand 19.12.2026)

> Erinnerung: **Dominik liefert noch 2–3 apb-Machbarkeitsstudien (PDF)** zur Kalibrierung. Vergleichsformat siehe `VALIDIERUNG.md`.

## 1. Änderungen mit Rechtsbezug
| Änderung | Grundlage | Wirkung |
|---|---|---|
| Dach-/Attika-/UG-Flächen nur über der Schwelle anrechenbar | § 255 Abs. 3 PBG (alt Abs. 2), VB.2020.00319 | gross: Attika/DG zusätzlich zur Ausnützung (Wermatswil 59 % → 99 %) |
| Attika-Fläche neu/alt, DG mit Kniestock | §§ 275, 280 PBG; BRGE III 0116/2023 | Geschossfläche im Dach realistisch |
| Geschosszahl aus Höhe mit 0.6 m Sockel (Annahme, sichtbar) | § 275 Abs. 3 PBG | keine Überschätzung bei Zonen ohne VG-Zahl |
| Mehrlängenzuschlag je Fassade | §§ 21–27 ABV, BZO; BRGE I 0115/2018 | lange Bauten korrekt weiter weg |
| Abstand zu nahen Nachbarbauten | § 274 PBG | Baufeld kleiner neben Grenzbauten |
| Kantonaler Mindestabstand ab 12 m Höhe + Mehrhöhe | § 270 Abs. 2 PBG | hohe Zonen: weniger Fläche (Uster Z5 99 % → 87 %) |
| Abstand zwischen eigenen Bauten: grosser + kleiner Abstand statt 2 × kleiner | § 271 PBG («beidseitig nötige Grenzabstände») | Zeilen/Siedlungen nicht mehr zu dicht |
| Variante «Höhe bis 12 m»: ohne Zuschlag nach § 270 Abs. 2 enger stellen (Seestrasse Z5: 52 % → 62 %) | § 270 Abs. 2, § 271 PBG | Hebel 19 |
| Gelände aus swissALTI3D: Höhen, mittleres Gefälle, Hanglage-Hinweis (auch im PDF) | § 5 ABV, § 275 Abs. 3 PBG | Hanglage nicht mehr stillschweigend eben |
| Geplanter Gewässerraum (ohne Vorwirkung) als Näherung, Hinweis Übergangsstreifen 8 m + Sohle | GSchV Übergangsbest. 4.5.2011 Abs. 2, Art. 41c | Beleg in BELEGE.md Abschnitt 8 |
| Mehrlängenzuschlag zwischen eigenen Bauten nach der zugewandten Fassade, grosse Seite mit eigener Schwelle (z. B. Greifensee 18 m) | § 271 PBG, BZO (Greifensee Art. 27 Abs. 1) | genauer statt pauschal |
| Volketswil KII: AZ nach Ortsteil über die PLZ (neues Feld `az_plz`) | BZO Volketswil Art. 12 Abs. 1 | 60 % statt pauschal 50 % in Volketswil/Hegnau |
| Hebel Grenzbau / geschlossene Überbauung; Ampel für Leitungen, Naturgefahren, Denkmal | §§ 286, 287, 289 PBG | Hinweise |
| Strassenabstand 6 m nur ohne Baulinie | § 265 PBG | Baufeld grösser an Strassen mit Baulinie |
| Wald-/Gewässerabstandslinien, Gewässerraum | §§ 67, 262 PBG; Art. 41c GSchV | Baufeld korrekt beschnitten |
| Grosser Grundabstand frei wählbar | Gossau Art. 26, Fällanden Art. 25 | Gossau: Baufeld +16 % (Testparzelle) |
| Kleinerer Abstand je weggelassenes Geschoss als Variante | Uster Art. 45 Abs. 2 u. a. | z. T. grösste Fläche |
| Rechtsstand je BZO mit Warnung | §§ 234 f. PBG | Uster/Wetzikon: festgesetzt, nicht in Kraft |
| Hebel-Panel (20 Hebel mit Status und Paragraph) | PBG/ABV/BZO, siehe `BAURECHT-RECHENKERN.md` | Nachvollziehbarkeit |
| Limitierende Regel je Variante | – | Nachvollziehbarkeit |
| PDF mit Hebel-Seite, Rechtsstand, PBG/ABV-Quellen | – | Bericht |
| BZO-Daten 13 Gemeinden korrigiert/erweitert (123 Zonen, inkl. Kernzonen Volketswil, Greifensee, Egg, Wetzikon, Seegräben) | BZO je Gemeinde | siehe `bzo_daten.py` |

## 2. Offene Auslegungsfragen (für Thomas oder Pia)
1. **Rechtsstand Uster/Wetzikon:** Mit welcher BZO rechnen wir in Studien bis zur Genehmigung – alte, neue oder strengere von beiden?
2. **§ 255 PBG in der Praxis:** Wird die freie DG-/Attikafläche bei den Gemeinden im Einzugsgebiet so gerechnet (Schwelle = zulässige GF ÷ zulässige VG je Geschoss)? Gibt es Gemeinden mit abweichender Praxis?
3. **Grosser Grundabstand bei schräg stehenden Bauten** (Greifensee «die beiden am meisten gegen Süden gerichteten Seiten»): Wie wird bei 45° gemessen?
4. **Gossau Art. 26:** Darf der grosse Abstand zur Strasse gelegt werden, sodass dort nur der Strassenabstand gilt – bestätigt das Bauamt diese Lesart?
5. **Waldabstands-/Gewässerabstandslinien:** Das Werkzeug nimmt den kleineren Parzellenteil als verbotene Seite. Gibt es Fälle, in denen das falsch ist?
6. **§ 270 Abs. 2 PBG bei hohen Bauten:** Wächst der Mindestabstand ab 12 m Höhe auch dort, wo die BZO einen eigenen Grundabstand festlegt (z. B. W4 Uster, 5 m), und zählt die Attika mit?
7. **Volketswil Kernzone II:** erledigt – Art. 12 Abs. 1 gelesen (Volketswil/Hegnau 60 %, Gutenswil 50 %). Das Werkzeug wählt nach PLZ (8604 → 60 %, 8605 → 50 %, ohne PLZ 50 %). Offen nur: Gibt es Adressen mit PLZ 8604 auf Gutenswiler Gebiet?
8. **Untergeschoss am Hang:** Wann gilt ein Hanggeschoss als UG (§ 275 Abs. 3 PBG) – Erfahrungswerte aus Projekten?
9. **Gebäudeabstand zwischen eigenen Bauten (§ 271 PBG):** Das Werkzeug rechnet grossen + kleinen Abstand (Hauptseite gegen Rückseite) und ab 12 m Höhe hinter der 20-m-Zone mindestens den Abstand nach § 270 Abs. 2 je Seite. Entspricht das der Praxis bei Arealüberbauungen und Siedlungen?

## 3. Testergebnisse
Siehe `TESTS.md` (Vorher/Nachher mit limitierender Regel).

## 4. Geänderte Dateien
- `assets/js/potenzial.js`
- `assets/css/style.css`: nur der Block ab `/* Potenzial v2 */` am Ende
- `assets/data/bzo.json`, `content/potenzial/bzo.json`, `content/potenzial/bzo_daten.py`
- `content/potenzial/`: `BAURECHT-RECHENKERN.md`, `BELEGE.md`, `BZO-FORMAT.md`, `TESTS.md`, `UEBERGABE.md`, `SETZUNG-UND-STANDARDS.md`
- `content/OFFENE-PUNKTE.md`: Abschnitt «Potenzial-Werkzeug» am Ende
- `tools/potenzial_variante.py`, `varianten/potenzial/`

## 5. Zusammenführen in die Hauptseite
1. Dateien aus Abschnitt 4 vom Branch übernehmen. Bei `style.css` und `OFFENE-PUNKTE.md` nur die angehängten Blöcke übernehmen, nicht die ganze Datei.
2. Bauen wie in `CLAUDE.md`.
3. Prüfen: `potenzial.html` mit einer Uster-Adresse öffnen. Erwartet werden Hebel-Panel, Varianten mit «begrenzt durch …» und ein PDF mit 5–6 Seiten.
4. Danach `varianten/potenzial/` löschen.
5. `assets/data/bzo-zh-neu.json` (Zonen-Session) wird automatisch mitgeladen. Gemeinden in `bzo.json` gehen vor.

## Abgleich mit der Zonen-Session (160 Gemeinden, Branch `claude/busy-hypatia-n8acj7`)
- **Arbeitsteilung:** `assets/data/bzo.json` erzeugt nur noch `tools/zonen_bzo_bauen.py`. `bzo_daten.py` schreibt nur `content/potenzial/bzo.json`; mit `--web` schreibt es zusätzlich `assets/data/bzo.json` (nur für Tests).
- **Schwerzenbach:** Die neue BZO gilt (genehmigt 20.3.2026, teilweise in Kraft). Die Zonenwerte kommen aus der Zonen-Datei (`ersetzen`). Meine Gemeindefelder sind gegen den neuen Text geprüft: Abstandsreduktion Art. 29 (jetzt je 3 m Fassadenhöhe), Mehrlängenzuschlag Art. 28, Arealüberbauung Art. 24–26. Dazu `ivhb` und `rechtsstand: teilweise`.
- **Wetzikon:** Die Zahlen sind gleich, nur die Begriffe unterscheiden sich (in Kraft: Gebäudehöhe, festgesetzte Revision: Fassadenhöhe). W1.3 A/B und ZB gibt es nur in der Revision.
- **Volketswil:** W1/30 FH 5.0 m laut BZO Art. 21 (Handwert richtig, Kanton 5.5 m veraltet). KII: Handwert 50 % + `az_plz` (8604 → 60 %) behalten.
- **Generator-Befund:** Er übernimmt bisher nur einen Teil der Handfelder. Es fehlten u. a. `ivhb`, `rechtsstand`, `abstand_red_*`, `areal_*`, `grosser_abstand_*`, `gf_modus`, `az_plz`, `gewerbe_bonus_rel`, `ug_wohnen`, `vorzone`, `dachaufbauten` und die Schwelle im `mlz`. Folge: Loren-Allee Uster 99 % → 78 %, Kernzonen ohne Ergebnis. Bitte alle Handfelder unverändert übernehmen.
- **Werkzeug mit 160 Gemeinden getestet:** 9 Adressen, keine JS-Fehler, Ladezeit unverändert. Ohne Grenzabstand: Warnung «mit 3.5 m gerechnet, eher zu gross», auch im PDF. Sie entfällt, wenn der Zonenhinweis selbst auf § 270 verweist. Ohne Dichte: «keine Dichte erfasst – keine Geschossfläche» statt «zu schmal».

## Empfehlung Rechtsstand Uster und Wetzikon (für Dominik)
Rechtslage: Bis zur Genehmigung gilt die bisherige BZO. Die festgesetzte Revision wirkt negativ voraus (§§ 234 f. PBG): Ein Projekt darf ihr nicht widersprechen. Heute rechtssicher ist deshalb **je Regel der strengere Wert aus alt und neu**.
**Empfehlung:**
1. Kurzfristig weiter mit der festgesetzten Revision rechnen, mit sichtbarem Hinweis (so umgesetzt). apb-Studien zielen meist auf Eingaben nach der Genehmigung.
2. Mittelfristig beide Fassungen erfassen: Die Zonen-Session liefert die geltende, die Handerfassung die festgesetzte. Das Werkzeug zeigt «nach geltender BZO» und «nach Revision» und rechnet für «heute» den strengeren Wert.

## Entscheid Dominik (19.12.2026) und Umsetzung
- Uster und Wetzikon rechnen mit der **geltenden BZO**. Die festgesetzte Revision erscheint als Hinweis (Feld `laufend`, Text nach §§ 234 f. PBG).
- Arbeitsteilung mit der Zonen-Session (Variante b):
  - Uster (198.json), Wetzikon (121.json) und Schwerzenbach (197.json) kommen aus den belegten Zonen-Dateien.
  - `bzo_daten.py` exportiert nur noch 10 Gemeinden. Die Revisionswerte von Uster und Wetzikon stehen in `content/potenzial/bzo-laufend.json`, für eine spätere Variante «nach Revision».
- Folge für Tests: Die Uster-Testparzellen (Loren, Seestrasse, Gschwader, Brunnen, Wilstrasse …) ändern sich mit der geltenden BZO. `TESTS.md` wird neu gerechnet, sobald 198.json fertig ist.
- `ivhb` wird zuerst auf der Zone gelesen, dann auf der Gemeinde, sonst aus fh/gh abgeleitet.

## Strengerer Wert je Regel (Entscheid Dominik, 19.12.2026)
Rechtsgrundlage: §§ 234 f. PBG. Eine festgesetzte, noch nicht genehmigte Revision darf ein Vorhaben nur einschränken (negative Vorwirkung, höchstens 3 Jahre). Wie das im Einzelfall angewendet wird, ist Auslegung: mit dem Bauamt klären.
- **Daten:**
  - Die geltende BZO steht in `assets/data/bzo.json`, die Revision in `assets/data/bzo-laufend.json`.
  - Die Revision stammt aus `bzo_daten.py` (Dict `L`) und hat dieselben Felder wie bzo.json, dazu `verfahren`, `rechtsstand: "festgesetzt"`, `bfs`, `quelle` und `stand`.
  - Den Zonen-Generator übernimmt `L` unverändert.
- **Regel im Werkzeug** (`strenger()` in potenzial.js). Grundlage ist die geltende Zone, fehlt dort ein Wert, gilt der Gemeindewert. Pro Feld wird so entschieden:

  | Feldgruppe | Felder | Massgebend | Fehlt in der geltenden BZO |
  |---|---|---|---|
  | Ziffern, Geschosse, Länge | az, bmz, uez, vg, dg, laenge, tiefe_max | Minimum | Revisionswert gilt (neue Einschränkung) |
  | Abstände und Mindestmasse | ga_k, ga_g, vorzone, laenge_min, tiefe_min, wohnanteil_min, gfz_gruen, areal_min | Maximum | Revisionswert gilt (neue Einschränkung) |
  | Abstand-Höchstmass | ga_max | Maximum | kein Revisionswert, denn eine neue Obergrenze wäre eine Lockerung |
  | Mehrlängenzuschlag | mlz | grösserer Faktor, kleinere Schwelle | Revisionswert gilt |
  | Boni | attika, az_bonus, gewerbe_bonus_rel, eg_bonus_bmz, areal_vg_plus, areal_fh_plus, kleinbauten_bmz, dachaufbauten | Minimum | kein Revisionswert, denn die geltende BZO gewährt den Bonus nicht |

  - **Höhen** (fh, fh_flach, fh_giebel, gh, gesamthoehe): Sie werden nur verglichen, wenn beide Fassungen dasselbe System haben (beide IVHB oder beide altes Recht). Sonst erscheint «Höhen nicht vergleichbar … beide prüfen», gerechnet wird nach der geltenden BZO. Eine Umrechnung zwischen Gebäudehöhe und Fassadenhöhe ist nicht belegt und wird nicht gemacht.
  - **Wohnen:** Schliesst die Revision Wohnen aus, gilt «kein Wohnen».
  - **Dachform:** Eine Dachform der Revision gilt, wenn die geltende BZO keine vorschreibt.
  - **Texte:** Texte der Revision (hinweis, ug_wohnen) erscheinen als Hinweis.
- **Anzeige:**
  - Ein Hinweis unter den Zonenwerten nennt die Felder, bei denen die Revision strenger ist.
  - Rechenweg und PDF zeigen je verglichenem Feld «geltend X · Revision Y» und die massgebende Fassung.
  - Der Text `laufend` (§§ 234 f.) entfällt dort, weil die Revision eingerechnet ist.
- **Genehmigung:** Ist die Revision genehmigt, wird `L[k]` die Grundlage (in G bzw. in den Zonen-Dateien) und aus `L` gestrichen.
- **Ergebnis Uster:**
  - Revision und geltende BZO sind bei AZ, VG, Länge und Abständen gleich.
  - Die Revision bringt nur Fassadenhöhen (IVHB). Die geltende BZO ist altes Recht ohne erfasste Höhe, deshalb gilt «nicht vergleichbar, beide prüfen».
  - Die Boni der Revision (Attika, Gewerbe +20 %, Areal-FH) werden nicht angerechnet, solange sie in der geltenden Erfassung fehlen. Gewerbe +1/5 und Areal +2 VG stehen dort nur als Text (Hinweis Zonen-Session).
- **Ergebnis Wetzikon:**
  - BMZ, Länge und Abstände sind gleich.
  - Höhen: geltend Gebäudehöhe, Revision Fassadenhöhe, mit denselben Zahlen laut Synopse. Trotzdem gilt «nicht vergleichbar», weil die Begriffe anders definiert sind.
  - Arealmindestfläche: In der geltenden BZO steht sie nur als Text (gleich 3000 bzw. 6000 m²), deshalb gilt der Zahlenwert der Revision. Das Resultat ändert sich nicht.
- **Tests:** siehe TESTS.md, Abschnitt «Strengerer Wert je Regel».
- Nachtrag (Test mit Zonen-Stand b68526f, 67 Gemeinden in bzo-laufend.json):
  - Einträge ohne `rechtsstand: "festgesetzt"` stammen aus dem kantonalen Layer «laufende Änderungen» und enthalten nur die geänderten Zonen. Eingerechnet wird nur eine Zone mit `stand` «festgesetzt …». Fehlt eine Zone dort, gilt sie als unverändert, ohne Hinweis.
  - Vollständige Erfassungen aus `L` (Uster, Wetzikon) melden fehlende Zonen.
  - Mindestmasse, die nur in der Revision stehen, gelten nur, wenn sie > 0 sind. Der Strassenabstand (vorzone) der Revision gilt nicht, wenn die geltende BZO keinen nennt, denn vorzone 0 wäre eine Lockerung (Befund Seestrasse Uster Z5).
  - Altikon (Festsetzung 5.5.2026): Die Grünflächenziffer 35 % aus der Revision ist als strenger eingerechnet.

## Rechtsstand Egg, Greifensee, Mönchaltorf geklärt (19.12.2026)
Alle drei Gemeinden sind jetzt `in_kraft` (vorher `pruefen`).

| Gemeinde | Festsetzung | Genehmigung | In Kraft | Beleg |
|---|---|---|---|---|
| Egg | 2.9.2024 | 6.8.2025 (KS-0175/25) | 1.10.2025 | WFS-Felder; BZO-Text Art. 50 |
| Greifensee | 26.11.2025 | 17.4.2026 (BDV 0071/25) | 10.7.2026 | WFS-Felder |
| Mönchaltorf (BZO 2026) | 8.12.2025 | 22.5. und 16.9.2026 (BDV 0014/26, 0013/26) | im ÖREB-Auszug in Kraft | BZO-Text; ÖREB-Auszug |

- **Quellen:**
  - WFS: kantonaler Layer `ogd-0156_arv_basis_np_gn_zonenflaeche_f`, Felder festsetzungsdatum, genehmigungsdatum und inkraftsetzungsdatum, Abfrage vom 19.12.2026.
  - ÖREB-Auszug: Parzelle CH834177107901 führt docid 5981 «Bauordnung Gemeinde Mönchaltorf (Stand 01.09.2026)» mit Status `inForce`.
- **Mönchaltorf:** Der WFS zeigt noch die Zonenplan-Daten von 1993 bis 2010, weil die Revision den Zonenplan dort nicht neu erfasst hat. Massgebend für den Rechtsstand ist der ÖREB-Auszug. Ein Inkraftsetzungsdatum ist nicht publiziert gefunden worden.
- Damit stehen keine Hand-Gemeinden mehr auf `pruefen`. Maur und Pfäffikon bleiben `teilweise` (Teile nicht genehmigt).
- Die Zonen-Session muss `bzo.json` neu erzeugen, damit die neuen Stand-Texte übernommen werden.
- **Nachtrag Zonen ohne Ziffer** (Zonen-Session a6f329e):
  - Eine Ziffer, die nicht erfasst ist, trägt jetzt `ziffer_offen` und damit q "kt". Dort rechnet das Tool keine Baufeld-Obergrenze. Beispiele: Höri WG 2 und Rickenbach WG2 haben neu AZ 0.5; Winterthur W2G und Bülach ZA haben q "kt".
  - Die rund 150 Kernzonen sind nicht einzeln gegen den Text geprüft. Ihre Baufeld-Obergrenze bleibt deshalb ausdrücklich eine Obergrenze und braucht eine Prüfung beim Bauamt.
