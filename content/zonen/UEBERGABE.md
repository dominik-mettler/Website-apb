# Übergabe Zonen-Session (Stand 19.12.2026)

Branch: `claude/busy-hypatia-n8acj7`. `assets/js/potenzial.js` ist **nicht** geändert.

## Ergebnis in Kürze
- **Alle 160 Zürcher Gemeinden** sind in `assets/data/bzo.json` (vorher 13). Grundlage ist der amtliche kantonale Datensatz
  «Nutzungsplanung – Grundnutzung» (OGD-WFS `ogd-0156_arv_basis_np_gn_zonenflaeche_f`). Er liefert je Zone: AZ/BMZ/ÜZ, Voll-, Dach-,
  Untergeschosse, Attika, Fassaden-, Gebäude-, Gesamthöhe, Grünflächenziffer, Wohnanteil, Rechtsstatus und Daten.
- **Nicht im Datensatz:** Grenzabstände, Mehrlängenzuschlag, Gebäudelänge, Arealbonus. Diese Werte stehen nur im BZO-Text. Für die
  apb-Orte und die Bezirke Uster, Hinwil, Pfäffikon und Meilen wurden sie aus den rechtsgültigen BZO geholt, je Zone mit Artikel, PDF-Seite
  und wörtlichem Beleg (`content/zonen/bzo/<BFS>.json`).
- **Stichproben:** Je Gemeinde 2 echte Parzellen (318 insgesamt) über WFS → amtliche Vermessung → ÖREB-Auszug geholt. Der Zonencode
  aus dem ÖREB findet in **318 von 318** Fällen den Eintrag in `bzo.json`, mit derselben Logik wie `auswerten()` (`tools/zonen_stichprobe.py`).
  Im Werkzeug selbst (lokal, Login apb/apb110) geöffnet: 6 Parzellen in Zürich, Schwerzenbach, Wetzikon, Dietikon, Bauma und Uster.
  Gemeinde und Zone wurden erkannt, die Werte erscheinen im Rechenweg.
- Stand je Gemeinde: `content/zonen/STAND.md`. Zählung: **146 geprüft, 10 erfasst, 4 fehlt** (160). **Alle Bezirke des Kantons ZH sind mit BZO-Werten erfasst.** Die 10 «erfasst» sind die Hand-Gemeinden der Potenzial-Session (Egg, Fällanden, Gossau, Greifensee, Grüningen, Maur, Mönchaltorf, Pfäffikon, Seegräben, Volketswil; Werte dort von Hand am BZO-Text erfasst, nicht über bzo-Dateien). Die 4 «fehlt» haben in der BZO selbst keine Dichteziffer.

## Was geprüft ist und was nicht
- **geprüft** (Status in STAND.md): BZO-Ergänzung mit Seitenbeleg. `tools/zonen_belege_pruefen.py` sucht jede Zahl auf der angegebenen
  PDF-Seite und vergleicht sie mit dem Kantonsdatensatz. Dazu kommt die Stichprobe. Erfasst haben Subagenten. Von Hand gegengelesen habe ich
  die Tabellen von Zürich (Art. 13) und Hombrechtikon (S. 21/29/31/33 als Bild, weil das PDF keinen lesbaren Textlayer hat).
- **erfasst:** nur Kantonsdaten. Dichte, Geschosse und Höhen sind amtlich. Ohne Grenzabstand zeichnet das Werkzeug kein Baufeld,
  bei Kernzonen ohne Ziffer gibt es dann keine Geschossfläche.
- **Gegenseitige Kontrolle:** Kantonsdaten und Handerfassung stimmten bei rund 60 Zonen überein. Abweichungen gab es nur dort, wo die
  Handerfassung veraltet war: **Schwerzenbach** (neue BZO in Kraft seit 2026, jetzt ersetzt) und **Wetzikon** (Handerfassung stammte aus dem
  IVHB-Entwurf, jetzt geltende BZO mit Gebäudehöhe). Umgekehrt hat der Kantonsdatensatz Fehler, die über den BZO-Text gefunden wurden,
  z. B. Lindau W3/2.0 (Kanton BMZ 1.5/2 VG, BZO 2.0/3 VG), Küsnacht QEZ, Dübendorf Z4; bei Uster Z3/Z5 führt der Kanton den Wohnanteil 20 % als Höchstwert, die Handerfassung als Mindestwert (nicht am Text geprüft, `wohnanteil_max` wird nicht übernommen).
  In solchen Fällen gilt der BZO-Text, und die Zone ist `unsicher` mit Hinweis markiert.

## Unsicher / offen
- **Zonen mit mehreren Werten unter einem Code** (z. B. Kernzonen Wangen/Brüttisellen, Bauma Dorf/Aussenwachten, Volketswil KII): Der Wert,
  der für die meisten Flächen gilt, ist eingetragen, die Zone ist `unsicher`, der Hinweis nennt die Alternativen. Massgebend ist der ÖREB-Auszug der Parzelle.
- **Rechtsstand:** Laufende Revisionen (Auflage, Festsetzung, Genehmigung) sind nicht übernommen. Sie stehen in `stand`/`laufend` und
  in `assets/data/bzo-laufend.json`. Festgesetzte Revisionen mit möglicher Vorwirkung gibt es z. B. in Uster (13.4.2026), Dübendorf, Rüti, Thalwil,
  Meilen, Winterthur und Erlenbach.
  **Uster, Wetzikon:** Entscheid Dominik 19.12.2026 – gerechnet wird nach geltender BZO (Uster Stand 25.3.2022, docid 9309; Wetzikon 3.10.2022, docid 8898), erfasst in `bzo/198.json` und `bzo/121.json`. Die festgesetzten Revisionen liegen bei der Potenzial-Session (`content/potenzial/bzo-laufend.json`); das Werkzeug nimmt je Regel den strengeren Wert.
- **Bubikon:** Das BZO-PDF hat keinen lesbaren Textlayer, die IVHB-Revision ist am 10.9.2026 genehmigt, die Inkraftsetzung ist ungeklärt.
  Es gibt nur Kantonsdaten.
- **Einzelfälle aus der BZO-Erfassung:**
  - Stäfa: Es gibt keinen konsolidierten Text, nur das Sammeldokument docid 6111 mit BZO 2010 und Fussnoten. Die Revisionen 2019, 2021 und 2024 berühren die Wohnzonen nach Stichprobe nicht. Die Gesamthöhe weicht vom Kanton ab (W2 7.5 statt 8.5, WG3 10.5 statt 11.5). «W3/2.4*» fällt durch `norm()` mit W3/2.4 zusammen und ist nicht getrennt erfasst. `ga_max` 10 ist gelesen als «bis auf maximal 10 m».
  - Männedorf K1/K2: Gebäudelänge und BMZ (K2 2.0 oder 2.2) sind je Kernzone verschieden, der Code ist derselbe; diese Werte sind weggelassen.
  - Männedorf und Oetwil a. S.: Grenzabstände stehen teils als «max.» im Text und sind als Mindestwerte gelesen.
  - Zollikon W 2.20: `fh_giebel` ist null.
  - Russikon W3: Die Kantons-AZ «5» ist nicht übernommen.
  - Horgen: Die Zonen von Hirzel stammen aus der Bauordnung Hirzel 1994/2011; ob sie nach der Fusion 2019 unverändert gilt, ist nicht geprüft.
  - Richterswil: Die Werte sind aus der Synopse der Teilrevision 2023 gelesen, weil es keinen konsolidierten Text gibt.
  - Codes mit mehreren Zonen und verschiedenen Massen (z. B. Adliswil K/QE, Kilchberg K): Diese Werte sind weggelassen und im Hinweis genannt.
  - Thalwil Z: Der Kanton führt AZ 100 %, der BZO-Text nennt keine Ziffer.
  - Neues Recht in der BZO, alter Kantonsdatensatz (z. B. Aeugst, Kappel): Erfasst die BZO Fassaden- oder Gesamthöhe, aber keine Gebäudehöhe, entfernt `zonen_bzo_bauen.py` die alte Gebäude- und Firsthöhe des Kantons.
  - Urdorf: Die Kantonscodes KA/50% und KB/50% kommen in der BZO nicht vor. Mehrere Kantonsvarianten passen nicht zum Text; übernommen ist der BZO-Text.
  - Oberengstringen W/1.7: Der Kanton hat unter diesem Code eine zweite Fläche (BMZ 3.0), die in der BZO nicht vorkommt. Sie ist nicht erfasst.
  - Hedingen WG 2.0: In der BZO steht BMZ 2.0, der Kanton führt teils 2.9.
  - Knonau: Die IVHB-Revision ist am 4.11.2026 genehmigt; ob sie in Kraft ist, ist nicht geprüft. Erfasst ist der alte Text.
  - Birmensdorf: Ob nach 2008 Grundmasse geändert wurden, ist nicht geprüft.
  - Rifferswil: Die BZO kennt keine Dichteziffer und keine Geschosszahl; das Volumen folgt aus Höhe, Länge und Abständen. Der Status bleibt «fehlt», weil das Werkzeug ohne Ziffer nicht rechnen kann.
  - Obfelden WG2/21: In der Tabellenüberschrift steht «/26»; angenommen ist ein Schreibfehler. Die Grünflächenziffer laut BZO (40 %/30 %) weicht vom Kanton ab.
  - Mettmenstetten W2b: Der Kanton führt bei einer Fläche Gesamthöhe 10.5 m, die BZO 13.0 m (Schrägdach) bzw. 10.8 m (Attika); erfasst ist 13.0 m.
  - Embrach Q4: BMZ 3.7, Gesamthöhe 16.5 m und Grundabstand 6 m gelten nur mit Gestaltungsplan; nach Regelbauweise ist nur Bestandsersatz erlaubt. Die Zone ist `unsicher`. Neu behält das Bauskript eine in der Erfassung gesetzte Markierung `unsicher: true`.
  - Freienstein-Teufen W1.5: Der Kanton hat eine zweite Fläche mit BMZ 2.0 und FH 7.5; die BZO kennt W1.5 nur mit BMZ 1.5. Vermutlich ist die Fläche falsch codiert, prüfen im ÖREB.
  - Ohne Dichteziffer in der BZO selbst: Rifferswil, Niederhasli (nur Kernzonen mit Geschossen), Schleinikon, Regensberg (K I ohne Masse, K II nur Geschosse/Abstände). Status «fehlt» bleibt, weil das Werkzeug ohne Ziffer nicht rechnet; das ist kein Erfassungsmangel.
  - Hüttikon: Der Kanton führt die giebelseitige Fassadenhöhe als Zuschlag (5 m), nicht als absolute Höhe; korrigiert (Zuschlag im Hinweis). Sonst ist fh_giebel überall absolut. W1.2 laut BZO BMZ 1.2/fh 6 m statt Kanton 1.5/7.5 m.
  - Oberglatt Z4/90: Gewerbeanteil laut BZO mind. 26 %, Kanton 35 %.
  - Weiach: Mehrlängenzuschlag nur als `mlz_g` erfasst; ob er auch beim kleinen Abstand gilt, ist offen.
  - Mehrere festgesetzte, aber nicht genehmigte Revisionen (z. B. Bachs, Stadel, Steinmaur, Rümlang) und genehmigte mit unklarer Inkraftsetzung (Boppelsen, Knonau, Bachenbülach): erfasst ist jeweils die geltende BZO.
  - Wädenswil: Die Codes W2A–C kommen doppelt vor und sind nicht erfasst.
- **Stadt Zürich:** Erfasst ist nur die BZO 2016. In Rekursgebieten gilt noch die BZO 91/99. Kern- und Quartiererhaltungszonen sind nur mit Geschosszahl erfasst.
- **4 Gemeinden ohne Dichte** im Kantonsdatensatz (Niederhasli, Regensberg, Rifferswil, Schleinikon) brauchen die BZO-Erfassung.
- Übrige Gemeinden (Bezirke Andelfingen, Winterthur): nur Kantonsdaten. Die Erfassung geht nach
  `content/zonen/ANLEITUNG-ERFASSUNG.md` weiter, etwa 3 Gemeinden pro Subagent-Lauf.

## Für die Potenzial-Session (Wissen / Änderungsvorschläge)
1. **Neue Felder in `bzo.json`**, von `potenzial.js` bisher ignoriert:
   - Gemeinde: `bfs`, `recht` (IVHB / altes Recht), `daten` (`kt`, `hand+kt`, `kt+bzo`), `laufend`, `geprueft`.
   - Zone: `q` (`kt` = kantonaler Datensatz, `bzo` = BZO-Text, `kt+bzo`), `unsicher` (true), `stand`, `fh_flach`, `gesamthoehe`, `firsthoehe`, `ffz`,
     `wohnanteil_min`, `gewerbeanteil_min`, `mlz_g`, `ga_max`.
   Vorschlag: Quellmarke «Kanton» statt «BZO-Tabelle», wenn `q == "kt"`, und eine Warnung, wenn `unsicher`.
2. **Nichtwohnzonen** haben jetzt `{"wohnen": false, "q": "kt", "hinweis": …}` (Gewerbe, Industrie, öffentliche Bauten, Erholung, Reserve,
   Landwirtschaft usw.). `kennwerte()` behandelt sie bereits richtig (`keinWohnen`).
3. **Ohne `ga_k`/`ga_g`** (Gemeinden mit Status «erfasst»): kein Baufeld. Vorschlag: Hinweis «Grenzabstand nicht erfasst – BZO Art. … prüfen» statt leerer Zeile.
4. **Höhen:** Bei altem Recht ist nur `gh` gesetzt. Die Zeile «Fassadenhöhe» zeigt dann «Gebäudehöhe …», das passt. `fh_flach` (Flachdach/Attika) wird nicht angezeigt.
5. Für Gemeinden mit **Kernzonen ohne Ziffer**: `gf_modus: "baufeld"` ist nur bei Uster gesetzt. Wenn erwünscht, kann die Zonen-Session ihn für alle
   K-/Q-Zonen mit Geschossen und Grenzabstand setzen. Das ist eine fachliche Entscheidung (Baufeld × Geschosse überschätzt in Kernzonen oft).
6. Gemeinde-Abgleich läuft über den Namen (`norm()`), das klappt für alle 160 Gemeinden. Robuster wäre `RealEstate.MunicipalityCode` ↔ `bfs`.
7. Dateigrösse `bzo.json`: ca. 480 KB roh, ca. 50 KB gzip. Für die Schweiz eine Datei pro Kanton (siehe `KONZEPT-SCHWEIZ.md`).
8. **Wichtig:** `content/potenzial/bzo_daten.py` schreibt beim Aufruf `assets/data/bzo.json` über und würde alles auf 13 Gemeinden zurücksetzen.
   Neu bauen nur mit:
   `python3 tools/zonen_wfs.py && python3 tools/zonen_dokumente.py && python3 tools/zonen_bzo_bauen.py && python3 tools/zonen_stand.py`.
   Handwerte in `bzo_daten.py` bleiben Quelle und haben Vorrang vor den Kantonsdaten. Eine BZO-Ergänzung mit `"modus": "ersetzen"` schlägt sie.

## Werkzeuge (neu, `tools/`)
| Skript | Zweck |
|---|---|
| `zonen_wfs.py` | Kantonsdatensatz (in Kraft + laufende Änderungen) → `content/zonen/wfs_zonen*.json` |
| `zonen_dokumente.py` | BZO-Dokumente je Gemeinde aus `oerebdocs.zh.ch/api/v1/documents.json` → `dokumente.json` |
| `zonen_bzo_bauen.py` | baut `assets/data/bzo.json`, `bzo-laufend.json`, `ABGLEICH.md`, `stand.json` |
| `zonen_auftrag.py` | Arbeitsblatt je Gemeinde (Zonen + Dokumente) |
| `zonen_pdf.py` | BZO-PDF holen, Seiten suchen/anzeigen |
| `zonen_belege_pruefen.py` | Belegprüfung der BZO-Ergänzungen → `PRUEFUNG.md` |
| `zonen_stichprobe.py` | echte Parzellen je Zone gegen ÖREB und `bzo.json` → `stichproben.json` |
| `zonen_stand.py` | `STAND.md` mit Status, Bezirk, Quelle |

## Geänderte Dateien
- `assets/data/bzo.json` (neu gebaut), `assets/data/bzo-laufend.json` (neu)
- `tools/zonen_*.py` (8 neue Skripte)
- `content/zonen/` (alles neu): `STAND.md`, `KONZEPT-SCHWEIZ.md`, `UEBERGABE.md`, `ANLEITUNG-ERFASSUNG.md`, `ABGLEICH.md`, `PRUEFUNG.md`,
  `bzo/<BFS>.json` (Ergänzungen), Zwischendaten `wfs_zonen.json`, `wfs_zonen_proj.json`, `dokumente.json`, `stand.json`, `stichproben.json`, `bezirke.json`

## Arbeitsteilung mit der Potenzial-Session (ab 19.12.2026)
- `assets/data/bzo.json` erzeugt nur `tools/zonen_bzo_bauen.py`, nie von Hand.
- 10 Hand-Gemeinden gehören der Potenzial-Session (`content/potenzial/bzo_daten.py`, `G`) und werden vollständig mit allen Feldern übernommen; nur fehlende Kantonszonen kommen dazu. Uster, Wetzikon, Schwerzenbach kommen aus `content/zonen/bzo/198|121|197.json`.
- Gemeindefelder aus den BZO-Dateien (alle ausser bfs, modus, docid, zonen, abweichungen_kanton, unsicher) gehen unverändert nach bzo.json, z. B. `areal_min`, `abstand_red_3m`, `rechtsstand`, `ivhb`.
- `rechtsstand`/`ivhb` setzt der Generator für alle übrigen Gemeinden (ivhb fehlt bei gemischtem Recht; potenzial.js leitet es dann je Zone aus fh/gh ab). `ga_k` 3.5, wo der Hinweis auf § 270 PBG/kantonale Mindestabstände verweist.

### Nachträge 19.12.2026 (Winterthur/Andelfingen)
- Uster: `areal_vg_plus: 2` je Zone W3*/W4*/Z3/Z5 (Art. 40/41, nicht W2); `gewerbe_bonus_rel` bewusst nicht gesetzt (Gebiet nicht parzellengenau), so mit Potenzial vereinbart. Revision Uster/Wetzikon in `bzo_daten.L` → `assets/data/bzo-laufend.json`.
- Dättlikon: Revision am 3.7.2026 genehmigt, Inkraftsetzung nicht geprüft → geltende BZO erfasst.
- Seuzach: Mehrlängenzuschlag begrenzt auf den doppelten Grundabstand (im hinweis). Schlatt: `rechtsstand: teilweise`. Hettlingen: Mehrlängenzuschlag nur im hinweis. Pfungen: Werte am Seitenbild geprüft (`beleg_bild`).
- Dachsen K: BZO BMZ 2.5 (Wohnen) / 3.0 (Gewerbe), Kanton 3.0 → 2.5 eingetragen, Abweichung begründet.
- Dorf: Kernzonen Gebäudelänge nur «ortsüblich» (keine Zahl). Buch am Irchel: Kernzonen Gebäudebreite 15 m nur im hinweis.
- Turbenthal: Tabelle Art. 14 am Seitenbild nachgeprüft; W2A/W2B/W3 Untergeschosse «–» → `ug: 0` (Subagent hatte 1). WG3 Spezial ohne Gebäudehöhe (9.0–9.7 m interpoliert), unsicher.
- Wiesendangen KC: verweist auf KB (Art. 24) → neues Recht, kt-Gebäudehöhe entfällt; BMZ 2.1 nur aus Kanton, unsicher.
- Winterthur: Mehrlängenzuschlag per 15.10.2026 aufgehoben; KI-Masse je Baubereich nur im hinweis; KII «vier Vollgeschosse» am Bild belegt.
- Andelfingen: drei Bauordnungen (Andelfingen/Adlikon/Humlikon), ivhb je Zone; WG2/WG3 Grund-BMZ 1.8/2.5 (Kanton führt Gewerbebonus als Grundwert 2.2/2.7). Humlikon W 2/30 fehlt im Kantonsdatensatz.
- Berg am Irchel: Gebiet Ifang W mit Gebäudehöhe 6.7 m (Kanton 7.0) nur im hinweis. Feuerthalen W 1.6: grosser Grundabstand 8.0 mit Fussnote «Gemeinderatsbeschluss 2.11.2026» → unsicher.
- `ZONEN_OHNE=31,33` lässt beim Bauen unfertige bzo-Dateien weg (laufende Erfassung).
- Henggart WG2/WG3: Widerspruch Art. 17 Fn. 4 (5/6 m allseitig vor Gewerbe) vs. Art. 21 Abs. 2 (3.5 m) → unsicher. Thalheim: WG2 nicht als Zone im BZO (nur Gewerbeerleichterung Art. 20), Masse von W2 übernommen, unsicher; Revision 16724 genehmigt 5.10.2026, Inkraftsetzung offen → `rechtsstand: pruefen`. Stammheim KWG ohne Grundmasse.
- Trüllikon: Zonencode K2E nicht im BZO-Text (nicht erfasst). Volken: Revision 17634 genehmigt 12.10.2026, nicht ausgewertet. Generator lässt `null` weg (null in bzo-Datei = Kantonswert verwerfen).
- Marthalen: Revision IVHB/Grünflächenziffer teilweise nicht genehmigt (15.10.2026, docid 17112), Inkraftsetzung offen → geltende BZO, `rechtsstand: pruefen`. Ossingen W3/55, WG3/55: UG «--» → `ug: 0`. Rheinau: Werte aus Synopse der IVHB-Revision (docid 16485, genehmigt 13.6.2025); die konsolidierte BZO (docid 11366, Stand 8.1.2026) ist ein Scan und nicht abgeglichen – bei Stichprobe prüfen.
- Rechtsstände 19.12.2026 geklärt (Beleg im Feld `stand`): Bauma, Bonstetten, Dänikon, Hittnau, Lufingen, Regensberg, Richterswil → in_kraft. Offen (`pruefen`), weil eine Revision genehmigt, aber nicht als in Kraft belegt ist: Bubikon (17006, gen. 10.9.2026), Dättlikon (16738, gen. 3.7.2026), Marthalen (17112, teilw. Nichtgenehmigung 15.10.2026), Thalheim (16724, gen. 5.10.2026) – klären über Gemeinde/Amtsblatt. Egg, Greifensee, Mönchaltorf: von der Potenzial-Session auf in_kraft geklärt (3407bb0).
- Test Potenzial (3c8b774): Zonen mit q «kt+bzo» ohne Ziffer gelten als «BZO ohne Ziffer» (Werkzeug rechnet Baufeld × Geschosse). Betroffen: 150 Kern-, 31 Quartiererhaltungs- und 13 Zentrumszonen (Kern-/Q-Zonen in ZH üblich ohne Ziffer, nicht einzeln nachgeprüft; Zentrumszonen am hinweis durchgesehen) sowie Niederhasli, Rifferswil, Schleinikon, Küsnacht W4/oB, Oberengstringen W Stalden und Uster D2 haben laut hinweis keine Ziffer. Korrigiert: Höri WG 2 und Rickenbach WG2 az 0.5 (reines Wohnen; 60 % mit Gewerbe im hinweis); Winterthur W2G und Bülach ZA `ziffer_offen`.

## Stichprobe BZO-Kennwerte (21.12.2026)
10 zufällige Gemeinden (Dättlikon, Uster, Marthalen, Lufingen, Birmensdorf, Dietikon, Uitikon, Urdorf, Oberweningen, Hüntwangen), 56 Zonen, 391 Werte gegen den BZO-Text: 387 ok.
- Korrigiert: Urdorf WG4/85% `ug` 1 → 0 (Art. 14: «–»); Uster K3/4 `laenge` 40 ergänzt (südlicher Teil, passend zu 3 VG; nördlich 60 m).
- Kein Fehler: Urdorf `gesamthoehe` = Gebäudehöhe + Firsthöhe (Kantonsdaten); Dietikon Z4 `ga_k` 3.5 = kantonales Mindestmass.
- Offen: Dättlikon – Technische Revision am 3.7.2026 genehmigt, Inkraftsetzung nicht belegt; Daten = altes Recht (2011). Lufingen – Genehmigung 15.10.2024 im PDF nicht ausgefüllt. Uster – Zonenstände 2023 (W2/40, W3/70G) jünger als PDF-Fassung 2022; neuere Fassung prüfen. Dietikon W2/25 (Art. 18) fehlt in den Daten, Zonenplan nicht geprüft.
